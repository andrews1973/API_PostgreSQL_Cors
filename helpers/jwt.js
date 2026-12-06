import jwt from "jsonwebtoken"

export const generateJWT = (usuario) => {

    return new Promise((resolve, reject) => {

    const privateKey = process.env.SECRET_KEY
    
    const payload = {
      id: usuario.id,
      name: usuario.name,
      role: usuario.role
    }

    // sing crea y firma un JWT (JSON Web Token). Recibe el payload (un objeto con datos que queremos guardar del usuario),
    // el payload no está cifrado. No debemos guardar contraseñas ni información sensible
    // la clave privada (que luego utilizaremos en verify para comprobar que el token no ha sido manipulado) 
    // un objeto de configuracion, 
    // y una funcion callback asincrona
    // tenemos que resolver esta asincronia con una promesa, tenemos que resolverlo con new Promise
    const token = jwt.sign(
        payload, 
        privateKey, 
        { expiresIn: '2h'},
        (error, token) => {
            if (error){
                console.log(error);
                reject('Error al generar JWT') // devolvemos el error va al catch del autControler
            } else {
                resolve(token) // devolvemos el token similar a return
            }
        })
    
    })

}

/* 
// VERSION SINCRONA TAMBINE FUNCIONARIA pero igual necesitamos que se asincrona
// No necesitamos await, new Promise(), resolve() ni reject()

export const generateJWT = (usuario) => {

    const privateKey = process.env.SECRET_KEY;

    const payload = {
        id: usuario.id,
        name: usuario.name,
        role: usuario.role
    };

    return jwt.sign(
        payload,
        privateKey,
        { expiresIn: '2h' }
    );
};

*/

// Gestionar el error desde el controlador

/*
export const createUser = async (req, res) => {

    try {

        // Creamos el usuario en la base de datos.
        const usuario = await UsuarioModelo.create(userData);

        // Generamos el token.
        const token = generateJWT(usuario);

        return res.status(201).json({
            ok: true,
            msg: "Usuario creado correctamente",
            token
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            ok: false,
            msg: "Error al crear el usuario"
        });
    }
};

*/

export const compararWT = (token)=>{
    const payload = jwt.verify(token, process.env.SECRET_KEY)
}

