import { response, request } from 'express';
import bcryptjs from 'bcryptjs';
import { generateJWTRoles } from '../helpers/generate_jwt.js';
import User from '../models/userMongoose.js';
import { googleVerify } from '../helpers/google-verify.js';

const controller = {

    login: async (req, res = response) => {
        const { email, password } = req.body;

        try {

            const user = await User.findOne({ email });

            if (!user) {
                return res.status(400).json({ msg: 'Usuario / Password no son correctos - correo' });
            }

            const validPassword = bcryptjs.compareSync(password, user.password);
            if (!validPassword) {
                return res.status(400).json({ msg: 'Usuario / Password no son correctos - password' });
            }

            const roles = [user.role]; 
            const token = generateJWTRoles(user._id, roles);

            console.log('Usuario correcto! ' + user.email);
            console.log('Token generado:', token);

            res.status(200).json({
                user,
                token
            });

        } catch (error) {
            console.log(error);
            res.status(500).json({ msg: 'Error en el servidor.' });
        }
    },

    register: async (req, res = response) => {
        const { name, email, password, role } = req.body;
        
        try {
            const user = new User({ name, email, password, role });

            const salt = bcryptjs.genSaltSync();
            user.password = bcryptjs.hashSync(password, salt);

            await user.save();
            const roles = [user.role];
            const token = generateJWTRoles(user._id, roles);

            console.log('Usuario registrado: ' + user.email);

            res.status(201).json({
                user,
                token
            });

        } catch (error) {
            console.log(error);
            res.status(500).json({ msg: 'Error al registrar usuario.' });
        }
    },

    googleSignIn: async (req = request, res = response) => {
    const { id_token } = req.body;

    try {
        const { name, email } = await googleVerify(id_token);

        let usuario = await User.findOne({ email });

        if (!usuario) {

            const data = {
                name,
                email,
                password,  
                roles: ['USER']
            };

            usuario = new User(data);
            await usuario.save();
        }

        if (usuario.state === false) { 
            return res.status(401).json({
                msg: 'Hable con el administrador, usuario bloqueado'
            });
        }

        const token = await generarJWT(usuario.id, usuario.roles);

        res.json({
            success: true,
            msg: 'Google Sign-In exitoso',
            user: usuario,
            token
        });

    } catch (error) {
        console.log(error);
        res.status(400).json({
            success: false,
            msg: 'El Token de Google no es válido'
        });
    }
}
};


export default controller;