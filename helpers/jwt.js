import jwt from "jsonwebtoken"

export const generateJWT = (usuario) => {

    return new Promise((resolve, reject) => {

    const privateKey = process.env.SECRET_KEY
    
    const payload = {
      id: usuario.id,
      role: usuario.role
    }

    // sing recibe el payload, la clave privada y un objeto de configuracion, y una funcion callback asincrona
    // tenemos que resolver esta asincronia con una promesa, tenemos que resolverlo con new Promise
    const token = jwt.sign(
        payload, 
        privateKey, 
        { expiresIn: '1h'},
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

export const compararWT = (token)=>{
    const payload = jwt.verify(token, process.env.SECRET_KEY)
}

