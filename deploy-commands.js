require('dotenv').config();
const { REST, Routes } = require('discord.js');

const commands = [
  {
    name: 'criarpainel',
    description: 'Criar painel de fila'
  }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {

    await rest.put(
      Routes.applicationGuildCommands(
        '1486887888716173545', // ID do BOT
        '1345568472549167186'  // ✅ SEU SERVIDOR (já coloquei)
      ),
      { body: commands }
    );

    console.log('✅ Comandos registrados!');
  } catch (error) {
    console.error(error);
  }
})();
``