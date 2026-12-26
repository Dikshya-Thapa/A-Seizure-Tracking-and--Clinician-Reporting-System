// Where each role lands after logging in
export const homeFor = (role) => (role === "doctor" ? "/doctor" : role === "admin" ? "/admin" : "/app");