import * as Location from 'expo-location';

export async function getCurrentLocation()
{
    let {status} = await Location.requestForegroundPermissionsAsync();

    if(status !== 'granted')
    {
        throw new Error('Permissão negada: Não foi possivel obter sua localização.');
    }

    let currentLocation = await Location.getCurrentPositionAsync({});
    return currentLocation.coords;
}