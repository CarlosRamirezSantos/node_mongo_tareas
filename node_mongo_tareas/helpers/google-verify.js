import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleVerify = async (idToken = '') => {
    try {
        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.GOOGLE_CLIENT_ID, 
        });

        const payload = ticket.getPayload();
        
        const { name, picture, email } = payload;

        return { name, img: picture, email };

    } catch (error) {
        console.error(error);
        throw new Error('Token de Google no válido');
    }
}