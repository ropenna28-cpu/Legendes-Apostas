require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ================= CONFIG =================
const canais = [
  '1346219444493619330',
  '1346219511191179389'
];

// ================= SISTEMAS =================
const filas = new Map();

client.once('clientReady', () => {
  console.log('✅ Bot ligado');
});

// ================= CRIAR THREAD =================
async function criarThread(interaction, jogadores) {

  const canalBase = interaction.guild.channels.cache.get(canais[0]);

  const numero = Math.floor(Math.random() * 999999);

  const thread = await canalBase.threads.create({
    name: `fila-${numero}`,
    autoArchiveDuration: 60
  });

  await enviarConfirmacao(thread, jogadores);

  return thread;
}

// ================= PAINEL CONFIRMAÇÃO =================
async function enviarConfirmacao(thread, jogadores) {

  thread.jogadores = jogadores;
  thread.confirmados = [];

  const embed = new EmbedBuilder()
    .setColor('#111111')
    .setTitle('🏐 1x1 Mobile - Gel Normal | R$2,00')
    .setDescription('**Confirmados:**\nNenhum jogador confirmou ainda.');

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('confirmar')
      .setLabel('Confirmar')
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId('cancelar')
      .setLabel('Cancelar')
      .setStyle(ButtonStyle.Danger)
  );

  await thread.send({
    content: `<@${jogadores[0]}> <@${jogadores[1]}>`,
    embeds: [embed],
    components: [row]
  });
}

// ================= EMBED FILA =================
function atualizarEmbed(msg, fila) {

  const lista = fila.length
    ? fila.map(id => `👤 <@${id}>`).join('\n')
    : 'Nenhum jogador';

  const embed = EmbedBuilder.from(msg.embeds[0]);

  embed.setDescription(
    `🏐 **Volleyball Legends**\n\n` +
    `🏆 **Formato**\n1x1 Mobile\n\n` +
    `💰 **Valor**\nR$2,00\n\n` +
    `⚡ **Jogadores**\n${lista}`
  );

  msg.edit({ embeds: [embed] });
}

// ================= EVENTO =================
client.on('interactionCreate', async interaction => {

  // ===== COMANDOS =====
  if (interaction.isChatInputCommand()) {

    // ===== PAINEL FILA =====
    if (interaction.commandName === 'criarpainel') {

      const embed = new EmbedBuilder()
        .setTitle('🏐 Filas Mobile')
        .setColor('#FFFFFF')
        .setThumbnail('https://i.imgur.com/8Km9tLL.png')
        .setDescription(
          `🏆 **Formato**\n1x1 Mobile\n\n` +
          `💰 **Valor**\nR$2,00\n\n` +
          `⚡ **Jogadores**\nNenhum jogador`
        );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('entrar')
          .setLabel('Entrar')
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId('sair')
          .setLabel('Sair')
          .setStyle(ButtonStyle.Danger)
      );

      await interaction.reply({
        embeds: [embed],
        components: [row]
      });

      const msg = await interaction.fetchReply();

      filas.set(msg.id, []);
    }

    // ===== PAINEL PIX =====
    if (interaction.commandName === 'painelpix') {

      const embed = new EmbedBuilder()
        .setColor('#111111')
        .setTitle('💰 Painel PIX')
        .setDescription(
          `🔑 **Chave PIX:**\nNão definida\n\n` +
          `📸 **QR Code:**\nNão definido`
        );

      const botoes = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('set_pix')
          .setLabel('Configurar PIX')
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId('ver_pix')
          .setLabel('Ver PIX')
          .setStyle(ButtonStyle.Secondary)
      );

      await interaction.reply({
        embeds: [embed],
        components: [botoes]
      });
    }
  }

  // ===== BOTÕES =====
  if (interaction.isButton()) {

    const msg = interaction.message;
    const msgId = msg.id;

    // ===== FILA =====
    if (filas.has(msgId)) {

      let fila = filas.get(msgId);

      if (interaction.customId === 'entrar') {

        if (!fila.includes(interaction.user.id)) {
          fila.push(interaction.user.id);
        }

        if (fila.length === 1) {
          fila.push(interaction.user.id);
        }

        await interaction.deferUpdate();
        atualizarEmbed(msg, fila);

        if (fila.length >= 2) {

          const thread = await criarThread(interaction, fila);

          const embedAviso = new EmbedBuilder()
            .setColor('#00ff88')
            .setTitle('✅ Fila criada!')
            .setDescription('Clique abaixo para entrar na partida');

          const botao = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setLabel('Entrar na Partida')
              .setStyle(ButtonStyle.Link)
              .setURL(thread.url)
          );

          const aviso = await interaction.followUp({
            embeds: [embedAviso],
            components: [botao]
          });

          setTimeout(() => aviso.delete().catch(() => {}), 8000);

          filas.set(msgId, []);
          atualizarEmbed(msg, []);
        }
      }

      if (interaction.customId === 'sair') {

        fila = fila.filter(id => id !== interaction.user.id);
        filas.set(msgId, fila);

        await interaction.deferUpdate();
        atualizarEmbed(msg, fila);
      }
    }

    // ===== CONFIRMAR =====
    if (interaction.customId === 'confirmar') {

      const thread = interaction.channel;

      if (!thread.confirmados)
        thread.confirmados = [];

      if (thread.confirmados.length === 0) {
        thread.confirmados.push(interaction.user.id);
        thread.confirmados.push(interaction.user.id);
      }

      const lista = thread.confirmados
        .map(id => `<@${id}>`)
        .join('\n');

      const embed = EmbedBuilder.from(interaction.message.embeds[0])
        .setDescription(`**Confirmados:**\n${lista}`);

      await interaction.update({ embeds: [embed] });

      if (thread.confirmados.length >= 2) {

        const embedFinal = new EmbedBuilder()
          .setColor('#111111')
          .setTitle('🏐 Partida Confirmada')
          .setDescription(
            `**Jogadores:**\n${lista}\n\n💰 Aguardando pagamento...`
          );

        await thread.send({ embeds: [embedFinal] });
      }
    }

    // ===== CANCELAR =====
    if (interaction.customId === 'cancelar') {

      await interaction.reply('❌ Partida cancelada');

      setTimeout(() => {
        interaction.channel.delete().catch(() => {});
      }, 2000);
    }

    // ===== PIX =====
    if (interaction.customId === 'set_pix') {
      await interaction.reply({
        content: '💰 Envie sua chave PIX aqui',
        ephemeral: true
      });
    }

    if (interaction.customId === 'ver_pix') {
      await interaction.reply({
        content: '📸 PIX ainda não definido',
        ephemeral: true
      });
    }
  }
});

client.login(process.env.TOKEN);
