import { fail, redirect } from '@sveltejs/kit';
import ResourceManager, { ResourceError } from '#lib/server/ResourceManager.js';
import Roles from '#lib/server/auth/Roles.js';
import authenticationManager from '#lib/server/auth/AuthenticationManager.js';
import reservationManager, {
	ReservationError
} from '#lib/server/reservations/ReservationManager.js';
import { formatDate } from '#lib/utils/datetime.js';

export async function load({ locals }) {
    if (!locals.user) {
        redirect(303, '/auth/login');
    }

    if (!authenticationManager.hasRole(locals.user, Roles.ROLES.ADMINISTRATOR)) {
        redirect(303, '/');
    }

	const resourceManager = new ResourceManager();
	const resources = await resourceManager.getResources();
	const reservations = await getReservationRows(locals.user);
	const users = await getReservableUsers();
	const bookingWindow = reservationManager.getBookingWindow();

	return { resources, reservations, users, bookingWindow };
}

// Gets students and faculty user details
async function getReservableUsers() {
	const students = await authenticationManager.getUsersByRole(
		Roles.ROLES.STUDENT
	);
	const faculty = await authenticationManager.getUsersByRole(
		Roles.ROLES.FACULTY
	);

	const users = [...students, ...faculty].map((user) => ({
		id: user.getUserId(),
		name: user.getName(),
		email: user.getEmail(),
		role: user.getRole()
	}));

	users.sort((a, b) => a.name.localeCompare(b.name));
	return users;
}

// Gets all reservations with the user names and statuses
async function getReservationRows(administrator) {
    const { upcoming, past } = await reservationManager.getAllReservations(administrator);
    const allReservations = [...upcoming, ...past];

    // Get all users by ID 
    const users = new Map();
    for (const reservation of allReservations) {
        if (!users.has(reservation.userId)) {
            const user = await authenticationManager.getUserById(reservation.userId);
            users.set(reservation.userId, user);
        }
    }

    const rows = [];
    for (const reservation of upcoming) {
        rows.push(toRow(reservation, users, 'Confirmed'));
    }
    for (const reservation of past) {
        rows.push(toRow(reservation, users, getPastStatus(reservation)));
    }
    return rows;
}

function getPastStatus(reservation) {
    if(reservation.status === "cancelled"){
        return "Cancelled";
    }
    return 'Completed';
}

// Makes a row to send to the frontend for a reservation
function toRow(reservation, users, statusLabel) {
    const user = users.get(reservation.userId);

    let userName = 'Unknown user';
    let userRole = '';
    if(user){
        userName = user.getName();
        userRole = user.getRole();
    }

    return {
        ...reservation,
        userName,
        userRole,
        statusLabel
    };
}

export const actions = {
    addResource: async ({ request, locals }) => {
        if (!locals.user) {
            return fail(401, { error: 'You must be logged in.' });
        }

        if (!authenticationManager.hasRole(locals.user, Roles.ROLES.ADMINISTRATOR)) {
            return fail(403, { error: 'Only administrators can add resources.' });
        }

        const formData = await request.formData();

        const name = String(formData.get('name') ?? '').trim();
        const type = String(formData.get('type') ?? '').trim();
        const building = String(formData.get('building') ?? '').trim();
        const description = String(formData.get('description') ?? '').trim();
        const room = String(formData.get('room') ?? '').trim();
        const capacityInput = String(formData.get('capacity') ?? '').trim();

        const details = {
            name,
            type,
            building,
            description,
            room,
            availability: formData.get('availability') === 'true'
        };

        if (capacityInput !== '') {
            details.capacity = Number(capacityInput);
        }

        try {
            const resourceManager = new ResourceManager();
            const resourceId = await resourceManager.addResource(locals.user, details);

            return {
                success: true,
                message: 'Resource added successfully!',
                resourceId
            };
        } catch (error) {
            if (error instanceof ResourceError) {
                return fail(400, { error: error.message });
            }

            console.error('Failed to add resource:', error);
            return fail(500, { error: 'Unable to add resource. Please try again.' });
		}
	},
	// Allows an administrator to edit an existing resource
	    editResource: async ({ request, locals }) => {
        if (!locals.user) {
            return fail(401, {
                resourceError: 'You must be logged in.'
            });
        }

        if (!authenticationManager.hasRole(locals.user, Roles.ROLES.ADMINISTRATOR)) {
            return fail(403, {
                resourceError: 'Only administrators can edit resources.'
            });
        }

        const formData = await request.formData();
        const resourceId = String(formData.get('resourceId') ?? '').trim();

        if (!resourceId) {
            return fail(400, {
                resourceError: 'Please select a resource.'
            });
        }

        const details = {
            name: String(formData.get('name') ?? '').trim(),
            type: String(formData.get('type') ?? '').trim(),
            building: String(formData.get('building') ?? '').trim(),
            description: String(formData.get('description') ?? '').trim(),
            room: String(formData.get('room') ?? '').trim()
        };

        const capacityInput = String(formData.get('capacity') ?? '').trim();

        if (capacityInput !== '') {
            details.capacity = Number(capacityInput);
        }

        try {
            const resourceManager = new ResourceManager();

            await resourceManager.editResource(
                locals.user,
                resourceId,
                details
            );

            return {
                resourceSuccess: 'Resource updated successfully!'
            };
        } catch (error) {
            if (error instanceof ResourceError) {
                return fail(400, {
                    resourceError: error.message
                });
            }

            console.error('Failed to edit resource:', error);

            return fail(500, {
                resourceError: 'Unable to edit resource. Please try again.'
            });
        }
    },
	    // Allows an administrator to remove an existing resource
    removeResource: async ({ request, locals }) => {
        if (!locals.user) {
            return fail(401, {
                resourceError: 'You must be logged in.'
            });
        }

        if (!authenticationManager.hasRole(locals.user, Roles.ROLES.ADMINISTRATOR)) {
            return fail(403, {
                resourceError: 'Only administrators can remove resources.'
            });
        }

        const formData = await request.formData();
        const resourceId = String(formData.get('resourceId') ?? '').trim();

        if (!resourceId) {
            return fail(400, {
                resourceError: 'Please select a resource.'
            });
        }

        try {
            const resourceManager = new ResourceManager();

            await resourceManager.removeResource(
                locals.user,
                resourceId,
                reservationManager
            );

            return {
                resourceSuccess: 'Resource removed successfully!'
            };
        } catch (error) {
            if (error instanceof ResourceError) {
                return fail(400, {
                    resourceError: error.message
                });
            }

            console.error('Failed to remove resource:', error);

            return fail(500, {
                resourceError: 'Unable to remove resource. Please try again.'
            });
        }
    },

    // Makes a reservation on behalf of a student or faculty member
	makeReservation: async ({ request, locals }) => {
		if (!locals.user) {
			redirect(303, '/auth/login');
		}

		const formData = await request.formData();
		const userId = formData.get('userId');
		const resourceId = formData.get('resourceId');
		const date = formData.get('date');
		const startHour = Number(formData.get('startHour'));
		if (!userId || !resourceId) {
			return fail(400, {
				reservationError:
					'Please choose a user and a resource from the suggestions.'
			});
		}

		try {
			// Checks the admin role, the user, the slot, and notifies the user
			const reservation = await reservationManager.makeReservationForUser(
				locals.user,
				userId,
				resourceId,
				date,
				startHour
			);

			return {
				reservationSuccess: `Reservation confirmed for ${formatDate(reservation.getDate())}, ${reservation.getTimeLabel()}.`
			};
		} catch (err) {
			if (err instanceof ReservationError) {
				return fail(400, { reservationError: err.message });
			}

			console.error('Failed to make reservation for user:', err);
			return fail(500, {
				reservationError: 'Something went wrong, please try again.'
			});
		}
	},
	// Cancels any student or faculty member's upcoming reservation
	cancelReservation: async ({ request, locals }) => {
		if (!locals.user) {
			redirect(303, '/auth/login');
		}

		const formData = await request.formData();
		const reservationId = formData.get('reservationId');

		try {
			// Checks the admin role, and notifies the owner
			await reservationManager.cancelReservationForUser(
				locals.user,
				reservationId
			);
			return { cancelSuccess: 'Reservation successfully cancelled' };
		} catch (err) {
			if (err instanceof ReservationError) {
				return fail(400, { cancelError: err.message });
			}

			console.error('Failed to cancel reservation for user:', err);
			return fail(500, {
				cancelError: 'Something went wrong, please try again.'
			});
		}
	}
};
