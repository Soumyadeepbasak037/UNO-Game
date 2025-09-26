const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const GameManager = require("./gameController");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const game = new GameManager();

io.on("connection", (socket) => {
  console.log(`User with socketID: ${socket.id} has connected`);

  socket.on("join_game", (username) => {
    const result = game.addPlayer(socket.id, username);

    if (!result) {
      socket.emit("error", "Game started");
      return;
    }

    io.emit(
      "players_update",
      game.players.map((player) => ({
        id: player.id,
        username: player.username,
        cards: player.hand.length,
      }))
    );
  });

  socket.on("start_game", () => {
    if (game.startgame()) {
      game.players.forEach((player) => {
        io.to(player.id).emit("hand_update", player.hand);
      });

      io.emit("game_started", {
        topCard: game.topCard,
        currentPlayer: game.getcurrentplayer.id,
      });
    } else {
      socket.emit("error", "Not enough players to start");
    }
  });

  socket.on("play_card", (card) => {
    const played = game.playCard(socket.id, card);
    if (!played) {
      socket.emit("error", "Card couldn't be played");
      return;
    }
    io.emit("card_played", {
      playerID: socket.id,
      card: played.card, // the playcard function return a success, message and the card provided to it by arguments.
      topCard: game.topCard,
      nextPlayer: game.getNextPlayer.id,
    });

    io.emit(
      "players_update",
      game.players.map((player) => ({
        id: player.id,
        username: player.username,
        cards: player.hand.length,
      }))
    );
    //check win
    const win = game.checkWin(socket.id);
    if (win) {
      io.emit("game_over", { winner: socket.id });
    }
  });

  socket.on("draw_card", () => {
    const card = game.drawCard(socket.id);

    if (!card) {
      socket.emit("Card couldnt be drawed");
      return;
    }
    socket.emit(
      "hand_update",
      game.players.find((p) => p.id === socket.id).hand
    );
    io.emit(
      "players_update",
      game.players.map((p) => ({
        id: p.id,
        username: p.username,
        cards: p.hand.length,
      }))
    );
  });
  socket.on("disconnect", () => {
    console.log("Player disconnected:", socket.id);
    game.players = game.players.filter((p) => p.id !== socket.id);

    io.emit(
      "players_update",
      game.players.map((p) => ({
        id: p.id,
        name: p.username,
        cards: p.hand.length,
      }))
    );
  });
});

server.listen(3000, () => {
  console.log("server running on port 3000");
});
