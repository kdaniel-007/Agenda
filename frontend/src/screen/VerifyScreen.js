import React, { useEffect, useState } from "react";
import { View, Text, Button, StyleSheet, Image, TouchableOpacity } from "react-native";
import { auth } from "../../../backend/firebaseFunction/config";
import SVGComponent from "./components/SVGComponent";
import { Dimensions } from 'react-native';
import ButtonGradient from "./components/ButtonGradient";
import { resendEmail } from "../../../backend/firebaseFunction/authFunctions";
import { useNavigation } from "@react-navigation/native";


const { width, height } = Dimensions.get('window');


const VerifyEmailScreen = ({ navigation }) => {

    useEffect(() => {
        const interval = setInterval(async () => {
            await auth.currentUser.reload(); //llamanos al usuario, diciendo ey dame la nueva info que tiene el user actual
            const refreshedUser = auth.currentUser;

            if (refreshedUser.emailVerified) {
                clearInterval(interval);
                // Forzar que App.js vea el cambio
                navigation.reset({
                    routes: [{ name: "MenuTabBar" }],
                });
            }
        }, 3000);

        return () => clearInterval(interval);
    }, []);

   
    return (
        <View style={styles.mainContainer}>
            <View style={styles.containerSVG}>
                <SVGComponent />
            </View>
            <View style={styles.container}>
                <Image
                    style={styles.gif}
                    source={require('../../../assets/cuaderno-abierto.gif')}
                />
                <Text style={styles.subtitle}>Válida tu dirección de correo electrónico</Text>
                <ButtonGradient
                    text={"Reeenviar correo de verificación"}
                    width={"80%"}
                    marginTop={"50"}
                    icon="mail"
                    onPress={() => resendEmail()}
                />
            </View>


        </View>
    );
};

export default VerifyEmailScreen;
const styles = StyleSheet.create({
    mainContainer: {
        backgroundColor: "#ffff",
        flex: 1
    },
    container: {
        alignItems: 'center',
        justifyContent: 'center',

    }, containerSVG: {
        height: height * 0.4,
    },
    subtitle: {
        fontSize: 15,
        color: "gray",
        marginBottom: 10,
    }, gif: {
        width: 200,
        height: 200,
    },
    singUp: {
        marginTop: 20,
        fontSize: 14.5,
        fontWeight: "bold",
    }
});
