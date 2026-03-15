const jwt = require("jsonwebtoken");
const protect = (req,res,next) => {
    let token;

    //check authorization header
    if(
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ){
        try {

            //get token from header
            token = req.headers.authorization.split(" ")[1];
            //verify token 
            const decoded = jwt.verify(token,process.env.JWT_SECRET)
            //attach user info to request
            req.user = decoded;
            //move to next middleware/controller
            next()

        } catch (error) {
            return res.status(401).json({
                message:"Not authorized,token failed"
            });
        }
    }
    if(!token){
        return res.status(401).json({
            message: "Not authorized, no token" 
        })
    }
};
module.exports = protect
