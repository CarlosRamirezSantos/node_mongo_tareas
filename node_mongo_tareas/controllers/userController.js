import User from '../models/userMongoose.js';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';

const controller = {

    usersGet: async (req, res) => {
        try {
           
            const users = await User.find().lean();
            
            if (users.length > 0) {
                console.log('🔵 User list successful!');
                res.status(200).json(users);
            } else {
                console.log('⚠️ No registered users!');
                res.status(200).json({ msg: 'No se han encontrado registros' });
            }
        } catch (error) {
            console.error('❌ Error getting users:', error);
            res.status(500).json({ msg: 'Error al obtener usuarios' });
        }
    },

    userGet: async (req, res) => {
        try {
            const user = await User.findById(req.params.id);
            
            if (user) {
                console.log('🔵 User found!');
                res.status(200).json(user);
            } else {
                console.log('⚠️ User not found!');
                res.status(404).json({ msg: 'Usuario no encontrado' });
            }
        } catch (error) {
            console.error('❌ Error getting user by ID:', error);
            res.status(500).json({ msg: 'Error al obtener usuario por ID' });
        }
    },

    usersPost: async (req, res) => {
        const { name, email, password, role } = req.body;

        try {
            const emailExists = await User.findOne({ email });
            if (emailExists) {
                return res.status(400).json({ msg: 'El correo ya está registrado' });
            }

            const salt = bcrypt.genSaltSync();
            const passwordHash = bcrypt.hashSync(password, salt);

            const newUser = new User({
                name,
                email,
                password: passwordHash,
                role: role || 'USER' 
            });

            await newUser.save();

            console.log('🔵 User registered successfully!');
            res.status(201).json(newUser);

        } catch (error) {
            console.error('❌ Error registering user:', error);
            res.status(500).json({ msg: 'Error al registrar usuario' });
        }
    },

    usersPut: async (req, res) => {
        const { id } = req.params;
        const { _id, password, email, ...rest } = req.body; 

        try {

            if (password) {
                const salt = bcrypt.genSaltSync();
                rest.password = bcrypt.hashSync(password, salt);
            }

            const updatedUser = await User.findByIdAndUpdate(id, rest, { new: true });

            if (updatedUser) {
                console.log('🔵 User updated successfully!');
                res.status(200).json(updatedUser);
            } else {
                console.log('⚠️ User not found to update!');
                res.status(404).json({ msg: 'Usuario no encontrado' });
            }
        } catch (error) {
            console.error('❌ Error updating user:', error);
            res.status(500).json({ msg: 'Error al actualizar usuario' });
        }
    },

    usersDelete: async (req, res) => {
        try {
            const deletedUser = await User.findByIdAndDelete(req.params.id);
            
            if (deletedUser) {
                console.log('🔵 User deleted successfully!');
                res.status(200).json(deletedUser);
            } else {
                console.log('⚠️ User not found to delete!');
                res.status(404).json({ msg: 'Usuario no encontrado' });
            }
        } catch (error) {
            console.error('❌ Error deleting user:', error);
            res.status(500).json({ msg: 'Error al eliminar usuario' });
        }
    },

    seedUsers: async (req, res) => {
        const quantity = req.body.cantidad || 10;
        const fakeUsers = [];

        for(let i=0; i < quantity; i++) {
            const salt = bcrypt.genSaltSync();
            fakeUsers.push({
                name: faker.person.fullName(),
                email: faker.internet.email(),
                password: bcrypt.hashSync('123456', salt), 
                role: 'USER'
            });
        }

        try {
            await User.insertMany(fakeUsers);
            console.log(`🔵 Seed executed: ${quantity} users created.`);
            res.json({ msg: `${quantity} usuarios creados correctamente` });
        } catch (error) {
            console.error('❌ Seed error:', error);
            res.status(500).json({ msg: 'Error al generar usuarios masivos', error });
        }
    }
};

export default controller;