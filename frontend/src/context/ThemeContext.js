import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {cerateContext, useState, useEffect, createContext} from "react"


export const ThemeContext = createContext();

export const ThemeProvider = ({children})=>{
    const [darkmode, setDarkMode]= useState(false)
    useEffect(()=>{
        const checkThemeSelected= async()=>{
            const storedDarkmode= await AsyncStorage.getItem("darkmode")
            if(storedDarkmode!==null){
                setDarkMode(storedDarkmode === "true")
            }
        }
        checkThemeSelected();
    },[])

    const toggleDarkmode = async()=>{
        const newValue = !darkmode;
        setDarkMode(newValue)
        await AsyncStorage.setItem("darkmode",newValue.toString())
    }

    return(
        <ThemeContext.Provider value={{darkmode,toggleDarkmode}}>
            {children}
        </ThemeContext.Provider>
    )
}