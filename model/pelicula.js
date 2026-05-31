import { DataTypes } from 'sequelize';
import sequelize from '../db.js';

const Pelicula = sequelize.define('Pelicula', {

    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },

    sinopsis: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    actores: {
        type: DataTypes.STRING,
        allowNull: false
    },

    genero: {
        type: DataTypes.STRING,
        allowNull: false
    }

}, {
    timestamps: false
});

export default Pelicula; 