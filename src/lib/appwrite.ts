import { Client, Account, Databases } from 'appwrite';

const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('69a6098b000967f0e5f2');

export const databases = new Databases(client);
export const account = new Account(client);

// Estos son tus IDs reales de las capturas
export const DB_ID = '69a60e56003decb6ae25'; 
export const COLLECTION_ID = 'table-empleados'; 

export { client };