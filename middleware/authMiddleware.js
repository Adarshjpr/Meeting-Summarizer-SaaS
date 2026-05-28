
const jwt = require('jsonwebtoken')

const  protectRoute = (req , res, next)=>{


    const token  =     req.headers.authorization?.split(" ")[1]


    if(!token){
      return  res.status(404).json({
            message:  'Access Denied. No token provided.'
        })
    }

try{

const verified = jwt.verify ( token  , process.env.JWT_SECRET)
 
console.log(verified)
req.user = verified;
next()

}catch(error){
    res.status(400).json({ message: 'Invalid or expired token.' });
}





}

module.exports = protectRoute;