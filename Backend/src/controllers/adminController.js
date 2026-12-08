import User, { ROLES } from '../models/userModel.js'
import SocialAccount from '../models/socialModel.js'

// @route GET /api/admin/users
//  all members with role, status and connected accounts
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: 1 })
    const accounts = await SocialAccount.find({ isConnected: true }).select('userId platform')

    const result = users.map((user) => ({
      ...user.toJSON(),
      platforms: accounts
        .filter((acc) => acc.userId.toString() === user._id.toString())
        .map((acc) => acc.platform),
    }))

    res.json({ users: result })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route PUT /api/admin/users/:id  body: { role?, isActive? }
export const updateUser = async (req, res) => {
  const { role, isActive } = req.body

  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot change your own role or status' })
  }
  if (role !== undefined && !ROLES.includes(role)) {
    return res.status(400).json({ message: 'Invalid role' })
  }

  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    if (role !== undefined) user.role = role
    if (isActive !== undefined) {
      user.isActive = Boolean(isActive)
      if (!user.isActive) user.refreshToken = undefined // end their session
    }
    await user.save()

    res.json({ user })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}
