import express from 'express';
import jwt from 'jsonwebtoken';

import sequelize from './db.js';
import Pelicula from './model/pelicula.js';

const app = express();

app.use(express.json());

const SECRET_KEY = 'mi_clave_super_secreta';


// MIDDLEWARE JWT

function verificarToken(req, res, next) {

    const authHeader = req.headers['authorization'];

    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {

        return res.status(401).json({
            mensaje: 'Token requerido'
        });

    }

    jwt.verify(token, SECRET_KEY, (error, usuario) => {

        if (error) {

            return res.status(403).json({
                mensaje: 'Token invalido o expirado'
            });

        }

        req.usuario = usuario;

        next();

    });

}


// LOGIN

app.post('/login', (req, res) => {

    const { username, password } = req.body;

    if (username === 'admin' && password === '1234') {

        const usuario = {
            nombre: 'Administrador'
        };

        const token = jwt.sign(usuario, SECRET_KEY, {
            expiresIn: '1h'
        });

        res.json({
            mensaje: 'Login exitoso',
            token
        });

    } else {

        res.status(401).json({
            mensaje: 'Credenciales incorrectas'
        });

    }

});


// CONEXION BASE DATOS

try {

    await sequelize.authenticate();

    console.log('Conexión con PostgreSQL establecida correctamente.');

    await sequelize.sync();

    const totalPeliculas = await Pelicula.count();

    if (totalPeliculas === 0) {

        await Pelicula.bulkCreate([
            {
                nombre: 'Titanic',
                sinopsis: 'Historia romantica en el Titanic.',
                actores: 'Leonardo DiCaprio, Kate Winslet',
                genero: 'Romance'
            },
            {
                nombre: 'Avengers Endgame',
                sinopsis: 'Los vengadores salvan el universo.',
                actores: 'Robert Downey Jr, Chris Evans',
                genero: 'Accion'
            }
        ]);

        console.log('Peliculas de ejemplo agregadas');

    }

} catch (error) {

    console.error('Error al inicializar la base de datos:', error);

}


// RUTA PRINCIPAL

app.get('/', (req, res) => {

    res.send('API de peliculas funcionando');

});


// GET TODAS LAS PELICULAS

app.get('/peliculas', verificarToken, async (req, res) => {

    const peliculas = await Pelicula.findAll();

    res.json(peliculas);

});


// GET PELICULA POR ID

app.get('/peliculas/:id', verificarToken, async (req, res) => {

    const pelicula = await Pelicula.findByPk(req.params.id);

    if (pelicula) {

        res.json(pelicula);

    } else {

        res.status(404).json({
            mensaje: 'Pelicula no encontrada'
        });

    }

});


// POST CREAR PELICULA

app.post('/peliculas', verificarToken, async (req, res) => {

    const peliculaNueva = await Pelicula.create(req.body);

    res.status(201).json({
        mensaje: 'Pelicula creada',
        pelicula: peliculaNueva
    });

});


// PUT ACTUALIZAR PELICULA

app.put('/peliculas/:id', verificarToken, async (req, res) => {

    const pelicula = await Pelicula.findByPk(req.params.id);

    if (pelicula) {

        await pelicula.update(req.body);

        res.json({
            mensaje: 'Pelicula actualizada',
            pelicula
        });

    } else {

        res.status(404).json({
            mensaje: 'Pelicula no encontrada'
        });

    }

});


// DELETE ELIMINAR PELICULA

app.delete('/peliculas/:id', verificarToken, async (req, res) => {

    const eliminado = await Pelicula.destroy({
        where: {
            id: req.params.id
        }
    });

    if (eliminado) {

        res.json({
            mensaje: 'Pelicula eliminada'
        });

    } else {

        res.status(404).json({
            mensaje: 'Pelicula no encontrada'
        });

    }

});


// SERVIDOR

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`Servidor corriendo en puerto ${PORT}`);

});