interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  password: string
  role: string
  permissions: string[]
}

// In-memory database
const users: User[] = []

// Mock database client
export const db = {
  user: {
    findUnique: async ({ where }: { where: { email: string } }) => {
      return users.find((user) => user.email === where.email) || null
    },
    create: async ({ data }: { data: Omit<User, "id"> }) => {
      const newUser = {
        ...data,
        id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      }
      users.push(newUser)
      return newUser
    },
  },
  query: {
    UserMessages: {
      findFirst: async ({ where }: any) => {
        // This is a mock implementation
        // In a real app, you would query a real database
        const userId = where(null, { eq: (a: string, b: string) => a === b }).right

        // For demo purposes, we'll return a mock message
        if (userId) {
          return {
            id: "msg_1",
            user_id: userId,
            message: "This is a sample stored message for the user.",
          }
        }

        return null
      },
    },
  },
  insert: async (table: any) => ({
    values: async (data: any) => {
      // Mock insert operation
      console.log("Inserted data:", data)
      return { id: "msg_1", ...data }
    },
  }),
  delete: async (table: any) => ({
    where: async (condition: any) => {
      // Mock delete operation
      console.log("Deleted with condition:", condition)
      return { count: 1 }
    },
  }),
}

