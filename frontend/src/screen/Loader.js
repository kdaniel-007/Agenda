import React, { useEffect, useState } from "react";
import { View, Text, Button, StyleSheet, Image, TouchableOpacity } from "react-native";
import SVGComponent from "./components/SVGComponent";
import { Dimensions } from 'react-native';
import ButtonGradient from "./components/ButtonGradient";
import { useNavigation } from "@react-navigation/native";


const { width, height } = Dimensions.get('window');


const LoaderScreen = ({ navigation }) => {
    
    return (

        <View style={styles.container}>
            <Image
                style={styles.gif}
                source={require('../../../assets/cuaderno-abierto.gif')}
            />
            <Text style={styles.subtitle}>Pequeñas metas grandes logros</Text>
        </View>

    );
};

export default LoaderScreen;
const styles = StyleSheet.create({

    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',

    },
    subtitle: {
        fontSize: 15,
        color: "gray",
        marginBottom: 10,
    }, gif: {
        width: 200,
        height: 200,
    }
});
