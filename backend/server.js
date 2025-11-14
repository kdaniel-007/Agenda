const express = require ('express')
const mongoose = require ('mongoose')
const bodyParser = require('body-parser')
const cors = require ("cors")

// crear el server http
const server= express();

//configuraciones

server.use(bodyParser.json())
server.use(cors())

mongoose.connect('mongodb+srv://movilesbasicas_db_user:c49A9ZCS0j9NvHKf@cluster0.pkxohp5.mongodb.net/PersonalCalendar')
.then(()=>console.log("Conexión éxitosa a PERSONALCALENDAR"))
.catch(err=> console.error("No se establecion conexión",err))

//RUTAS estas aun no las entiendo
const authRoutes= require ('./routes/rutasGenerales');
server.use('/api/PersonalCalendar', authRoutes);

const port = process.env.PORT || 5000;

server.listen(port,()=>{
    console.log(`servidor ejecutandose en el puerto ${port}`)
})