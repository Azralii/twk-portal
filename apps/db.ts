import mysql from 'mysql2';

// Skapa en anslutning
const connection = mysql.createConnection({
  host: '127.0.0.1',  // Lokal databasserver
  user: 'twk',        // Ditt databas-användarnamn
  password: 'ditt_lösenord',  // Ditt lösenord
  database: 'twk',    // Namnet på din databas
  port: 3306          // Standard MySQL-porten
});

// Anslut till databasen
connection.connect((err) => {
  if (err) {
    console.error('Fel vid anslutning: ', err);
    return;
  }
  console.log('Ansluten till MySQL-databasen!');
});

export default connection;
