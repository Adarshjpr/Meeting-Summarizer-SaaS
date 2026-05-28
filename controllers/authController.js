
const  bcrypt  = require("bcryptjs");
const User = require("../model/user");
const jwt = require('jsonwebtoken');

const register = async(req, res)=>{

try {

    const{name , email , password} = req.body;

    const  existingUser = await User.findOne({email})

     if(existingUser){
        return res.status(400).json({
            message:"user already register"
        })
     }

     const hashpassword = await bcrypt.hash( password , 10);

     const user = await User.create({
        name , email , password: hashpassword
     })

     console.log("user id show",user._id)
     const userData =  {
      id:user._id,
      email:email
     }
     const token = jwt.sign(userData, process.env.JWT_SECRET, { expiresIn: '1h' }); 
 res.status(200).json({
   success : true,
   message : " register success full",
   token : token
 })


}
 catch (error) {
    res.status(500).json(error);
  }
};
 const login = async(req, res )=>{
    const {email , password} = req.body

const  existingUser = await User.findOne({email})

if(!existingUser){
   return res.status(404).json({
      message:" pls register "
   })
}

const isMatch = await bcrypt.compare( password  , existingUser.password)
   const userData = {
      id: existingUser._id,
      email: existingUser.email,
    };
    const token  = await jwt.sign(userData, process.env.JWT_SECRET,{ expiresIn: '1h' })
    if (isMatch) {
       
      res.status(200).json({
         sccuess : true ,
         message :" you are success Login",
         token : token
      })
    } else {
    return res.status(404).json({
      message:" pls  enter a correct password "
   })
    }


 }

module.exports = { register , login };