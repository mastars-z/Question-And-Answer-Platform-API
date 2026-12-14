

export default function errorHandler(err, req, res, next){
    console.error(err)
    const status = err.status || err.statusCode
    if(res.headersSent){
        return next(err)
    }
    if(status && status >= 400 &&  status <= 499){
        return res.status(status).json({
            success: false,
            error: err.message
        })
    }
    return res.status(500).json({
        success: false,
        error: "server error occured."
    })
} 