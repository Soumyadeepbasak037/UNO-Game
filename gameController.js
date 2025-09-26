class gameManager {
  constructor() {
    this.players = [];
    this.deck = [];
    this.discardPile = [];
    this.currentPlayerIndex = 0;
    this.direction = 1;
    this.gameStarted = false;
    this.topCard = null;
  }

  generateDeck() {
    const colours = ["Red", "Green", "Blue", "Yellow"];
    const values = [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "skip",
      "reverse",
      "+2",
    ];
    let deck = [];

    colours.forEach((colour) => {
      values.forEach((value) => {
        deck.push({ colour, value });
        if (value !== "0") deck.push({ colour, value });
      });
    });

    for (let i = 0; i < 4; i++) {
      deck.push({ colour: "wild", value: "+4" });
      deck.push({ colour: "wild", value: "wild" });
    }
    this.deck = this.shuffle(deck);
  }

  getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  shuffle(arr) {
    for (let i = 0; i < arr.length; i++) {
      let j = this.getRandomInt(i, arr.length - 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  addPlayer(id, username) {
    if (!this.gameStarted) {
      this.players.push({ id, username, hand: [] });
      return true;
    }
    return false;
  }

  dealCards() {
    this.players.forEach((player) => {
      player.hand = this.deck.splice(0, 7);
    });

    const wild_action = ["+4", "+2", "wild", "reverse", "skip"];
    do {
      this.topCard = this.deck.pop();
      if (wild_action.includes(this.topCard.value)) {
        this.deck.append(this.topCard);
        this.topCard = null;
      }
    } while (!this.topCard);
  }

  startgame() {
    if (this.players.length < 2) return false;
    this.generateDeck();
    this.dealCards();
    this.currentPlayerIndex = 0;
    this.direction = 1;
    this.gameStarted = true;
    return true;
  }

  getcurrentplayer() {
    return this.players[this.currentPlayerIndex];
  }

  playCard(playerID, card) {
    const player = this.players.find((p) => p.id === playerID);
    if (!player) return { success: false, message: "Player not found" };

    const cardIndex = player.hand.findIndex(
      (c) => c.colour === card.colour && c.value === card.value
    );
    if (cardIndex === -1)
      return { success: false, message: "Card not in hand" };

    if (
      card.colour !== this.topCard.colour &&
      card.value !== this.topCard.value &&
      card.colour !== "wild"
    ) {
      return { success: false, message: "Invalid Move" };
    }

    player.hand.splice(cardIndex, 1); //remove card  cardindex
    this.discardPile.push(card);
    this.topCard = card;

    this.applyCardEffect(card);
    return { success: true, message: "Card played", card };
  }

  applyCardEffect(card) {
    if (card.value === "reverse") {
      this.direction *= -1;
    } else if (card.value === "skip") {
      this.advanceTurn();
    } else if (card.value === "+2") {
      const nextPlayer = this.getNextPlayer();
      nextPlayer.hand.push(...this.deck.splice(0, 2));
      this.advanceTurn();
    } else if (card.value === "+4") {
      const nextPlayer = this.getNextPlayer();
      nextPlayer.hand.push(...this.deck.splice(0, 4));
      this.advanceTurn();
    }
    this.advanceTurn();
  }

  getNextPlayer() {
    let nextIndex =
      (this.currentPlayerIndex + this.direction + this.players.length) %
      this.players.length;
    return this.players[nextIndex];
  }

  advanceTurn() {
    this.currentPlayerIndex =
      (this.currentPlayerIndex + this.direction + this.players.length) %
      this.players.length;
  }

  drawCard(playerId) {
    const player = this.players.find((p) => p.id === playerId);
    if (!player) return null;

    if (this.deck.length === 0) {
      this.deck = this.shuffle(
        this.discardPile.splice(0, this.discardPile.length - 1) // get from discardpile shufffle everything and insert into deck
      );
    }

    const card = this.deck.pop();
    player.hand.push(card);
    return card;
  }

  checkWin(playerId) {
    const player = this.players.find((p) => p.id === playerId);
    return player && player.hand.length === 0;
  }
}

module.exports = gameManager;
