import { blockUser, deleteUser, getAllUsers, unblockUser } from "../services/adminService.js";

export async function getAllUsersController(req, res) {
    const data = await getAllUsers()
    return res.status(200).json({
        success: true,
        data
    })
    
}

export async function blockUserController(req, res) {
    const id = Number(req.params.id)
    const adminId = Number(req.user.userId)
    if(!Number.isInteger(id) || id <= 0 || !Number.isInteger(adminId) || adminId <= 0){
        return res.status(400).json({
            success: false,
            error: "Invalid user or admin id."
        })
    }

    const data = await blockUser(id, adminId)
    if(!data){
        return res.status(404).json({
            success: false,
            error: "User not found."
        })
    }
    if(data.forbidden){
        return res.status(403).json({
            success: false,
            error: "Forbidden: Access Denied."
        })
    }
    return res.status(200).json({
            success: true,
            data
        })
}

export async function unblockUserController(req, res) {
    const id = Number(req.params.id)
    if(!Number.isInteger(id) || id <= 0){
        return res.status(400).json({
            success: false,
            error: "Invalid user id."
        })
    }

    const data = await unblockUser(id)
    if(!data){
        return res.status(404).json({
            success: false,
            error: "User not found."
        })
    }
    return res.status(200).json({
            success: true,
            data
        })
}

export async function deleteUserController(req, res) {
    const id = Number(req.params.id)
    if(!Number.isInteger(id) || id <= 0){
        return res.status(400).json({
            success: false,
            error: "Invalid user id."
        })
    }
    const data = await deleteUser(id)
    if(!data){
        return res.status(404).json({
            success: false,
            error: "User not found."
        })
    }
    if(data.forbidden === true){
        return res.status(403).json({
            success: false,
            error: "Forbidden: Access Denied."
        })
    }
    return res.status(200).json({
            success: true,
            data
        })
}