import jwt from 'jsonwebtoken'
import dotenv from 'dotenv';
dotenv.config();

export const generateJWT = (uid = '') => {

    console.log("⚠️ UID:" + uid)
    console.log("SECRET:", process.env.JWT_SECRET);
    let token = jwt.sign({ uid }, process.env.JWT_SECRET, {
        expiresIn: '4h' 
      });
    return token;
}

export const generateJWTRoles = (uid = '', roles = []) => { // Esta es la que voy a usar

    console.log("⚠️ UID:" + uid)
    console.log("SECRET:", process.env.JWT_SECRET)
    let token = jwt.sign({ uid, roles }, process.env.JWT_SECRET, {
        expiresIn: '4h' 
      });
    return token;
}