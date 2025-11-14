const mongoose = require('mongoose');

const CoOwnerSchema= new mongoose.Schema({
    idUser:{type: String, required:true}, //el uid del usuario al que se invito y acepto la soli
    idEvent:{type: String, required:true},
});

module.exports = mongoose.model('coownersevent', CoOwnerSchema);