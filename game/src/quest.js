export class QuestManager {
  constructor() {
    this.quests = [
      {
        id: 1,
        title: 'The Journey Begins',
        desc: 'Explore the island and visit the Oakhaven Village Market.',
        completed: false,
        check: (player, world) => {
          return player.discoveredLandmarks.has('market') || Math.hypot(player.x - world.villages[0].x, player.y - world.villages[0].y) < 100;
        }
      },
      {
        id: 2,
        title: 'Sea Breeze & Northern Lights',
        desc: 'Find the Sailboat at the pier, set sail across the water, and discover the Northern Lighthouse.',
        completed: false,
        check: (player, world) => {
          return player.discoveredLandmarks.has('lighthouse');
        }
      },
      {
        id: 3,
        title: 'Ancient Artifacts',
        desc: 'Journey into the Ancient Forest Ruins and retrieve the Lost Relic.',
        completed: false,
        check: (player, world) => {
          return player.inventory.relic || player.discoveredLandmarks.has('ruins');
        }
      },
      {
        id: 4,
        title: 'Wild Rider of Mount Ember',
        desc: 'Mount the swift horse and ride to the fiery slopes of Mount Ember in the southern isles.',
        completed: false,
        check: (player, world) => {
          return player.discoveredLandmarks.has('volcano');
        }
      },
      {
        id: 5,
        title: 'Grand Circumnavigation',
        desc: 'Discover all 5 landmarks across Windward Isles and return to Oakhaven Market to complete your voyage.',
        completed: false,
        check: (player, world) => {
          return player.discoveredLandmarks.size >= 5;
        }
      }
    ];
    this.currentQuestIndex = 0;
  }

  update(player, world) {
    if (this.currentQuestIndex < this.quests.length) {
      const q = this.quests[this.currentQuestIndex];
      if (!q.completed && q.check(player, world)) {
        q.completed = true;
        this.currentQuestIndex++;
        return `Quest Completed: ${q.title}!`;
      }
    }
    return null;
  }

  getCurrentQuest() {
    if (this.currentQuestIndex < this.quests.length) {
      return this.quests[this.currentQuestIndex];
    }
    return { title: 'All Quests Completed!', desc: 'You are the Master Explorer of Windward Isles!' };
  }
}
