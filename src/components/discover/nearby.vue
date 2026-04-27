<template>
  <div class="nearby">
    <mu-appbar title="附近" :zDepth="1">
      <mu-icon-button icon="arrow_back" slot="left" @click="closeNearby" />
    </mu-appbar>

    <div class="map-container">
      <div class="map-placeholder">
        <div class="user-marker" v-for="user in usersWithLocation" :key="user._id"
             :style="{left: getMarkerX(user), top: getMarkerY(user)}"
             @click="showUserProfile(user)">
          <mu-avatar :src="user.avatar" :size="40" />
          <div class="user-name" v-if="user._id === 0">我</div>
          <div class="user-name" v-else>{{user.name}}</div>
        </div>
      </div>
    </div>

    <mu-button class="nearby-btn" color="primary" @click="toggleNearbyPeople">
      <mu-icon value="people" />
      {{showNearbyPeople ? '隐藏附近的人' : '查看附近的人'}}
    </mu-button>

    <div class="nearby-people" v-if="showNearbyPeople">
      <mu-list>
        <mu-list-item v-for="user in nearbyPeople" :key="user._id"
                      @click="showUserProfile(user)">
          <mu-avatar :src="user.avatar" slot="leftAvatar" />
          <span>{{user.name}}</span>
          <div class="distance" slot="right">
            {{getDistance(user)}} km
          </div>
        </mu-list-item>
        <mu-divider v-for="(user, index) in nearbyPeople" :key="'divider-' + user._id"
                    v-if="index < nearbyPeople.length - 1" />
      </mu-list>
    </div>

    <mu-dialog :open="showProfileDialog" title="用户资料" @close="showProfileDialog = false">
      <div class="user-profile" v-if="selectedUser">
        <div class="profile-header">
          <mu-avatar :src="selectedUser.avatar" :size="80" />
          <div class="profile-info">
            <h3>{{selectedUser.name}}</h3>
            <p>{{selectedUser.explain || '这个人很懒，什么都没写'}}</p>
          </div>
        </div>
        <div class="profile-details">
          <mu-list>
            <mu-list-item title="性别" :describeText="getGenderText(selectedUser.gender)" />
            <mu-divider />
            <mu-list-item title="生日" :describeText="selectedUser.birthday" />
            <mu-divider />
            <mu-list-item title="地区" :describeText="selectedUser.address" />
            <mu-divider />
            <mu-list-item title="距离" :describeText="getDistance(selectedUser) + ' km'" />
          </mu-list>
        </div>
        <div class="profile-actions">
          <mu-button v-if="!isFriend(selectedUser._id)" color="primary" @click="addAsFriend">
            <mu-icon value="person_add" />
            添加好友
          </mu-button>
          <mu-button v-if="isFriend(selectedUser._id)" color="primary" @click="startChat">
            <mu-icon value="chat_bubble" />
            发送消息
          </mu-button>
          <mu-button v-if="!isFriend(selectedUser._id)" color="secondary" @click="sendMessageToStranger">
            <mu-icon value="message" />
            临时消息
          </mu-button>
        </div>
      </div>
    </mu-dialog>

    <mu-dialog :open="showStrangerMessageDialog" title="发送临时消息" @close="showStrangerMessageDialog = false">
      <div class="stranger-message-form">
        <p class="message-warning">注意：未添加好友只能发送一条消息</p>
        <mu-text-field v-model="strangerMessage" hintText="输入消息内容" multiLine :rows="3" />
        <div class="message-actions">
          <mu-button flat @click="showStrangerMessageDialog = false">取消</mu-button>
          <mu-button color="primary" @click="sendStrangerMessage" :disabled="!strangerMessage.trim() || hasSentMessageToStranger">
            发送
          </mu-button>
        </div>
        <p v-if="hasSentMessageToStranger" class="already-sent">您已向该用户发送过一条消息，不能再发送了</p>
      </div>
    </mu-dialog>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'

export default {
  name: 'nearby',
  data() {
    return {
      showNearbyPeople: false,
      showProfileDialog: false,
      showStrangerMessageDialog: false,
      selectedUser: null,
      strangerMessage: '',
      myLocation: {
        lat: 39.9042,
        lng: 116.4074
      },
      generatedNearbyPeople: []
    }
  },
  computed: {
    ...mapState(['data', 'messageList']),
    usersWithLocation() {
      const users = [
        {
          ...this.data.self,
          location: this.myLocation
        }
      ]
      this.data.friends.forEach(friend => {
        users.push({
          ...friend,
          location: this.getRandomLocation()
        })
      })
      return users
    },
    nearbyPeople() {
      if (this.generatedNearbyPeople.length === 0) {
        this.generateNearbyPeople()
      }
      return this.generatedNearbyPeople
    },
    hasSentMessageToStranger() {
      if (!this.selectedUser) return false
      const strangerMessages = JSON.parse(localStorage.getItem('strangerMessages') || '{}')
      return !!strangerMessages[this.selectedUser._id]
    }
  },
  methods: {
    ...mapMutations(['showNearby', 'getActiveId', 'showDialog', 'addFriend']),
    closeNearby() {
      this.$store.commit('showNearby', false)
    },
    toggleNearbyPeople() {
      this.showNearbyPeople = !this.showNearbyPeople
      if (this.showNearbyPeople && this.generatedNearbyPeople.length === 0) {
        this.generateNearbyPeople()
      }
    },
    getRandomLocation() {
      const offset = 0.05
      return {
        lat: this.myLocation.lat + (Math.random() - 0.5) * offset,
        lng: this.myLocation.lng + (Math.random() - 0.5) * offset
      }
    },
    getMarkerX(user) {
      const baseX = 50
      const offsetX = (user.location.lng - this.myLocation.lng) * 1000
      return Math.max(10, Math.min(90, baseX + offsetX)) + '%'
    },
    getMarkerY(user) {
      const baseY = 50
      const offsetY = (this.myLocation.lat - user.location.lat) * 1000
      return Math.max(10, Math.min(90, baseY + offsetY)) + '%'
    },
    generateNearbyPeople() {
      const names = ['张伟', '王芳', '李娜', '刘洋', '陈明', '杨丽', '赵强', '黄敏', '周杰', '吴静']
      const avatars = [
        '/static/images/avatar.jpg',
        '/static/images/avatar1.jpg',
        '/static/images/avatar2.jpg',
        '/static/images/avatar3.jpg'
      ]
      const explains = [
        '喜欢旅行和摄影',
        '美食爱好者',
        '程序员一枚',
        '健身达人',
        '音乐爱好者',
        '喜欢阅读和写作'
      ]

      const nearby = []
      for (let i = 0; i < 8; i++) {
        const id = 100 + i
        if (!this.isFriend(id)) {
          nearby.push({
            _id: id,
            name: names[i % names.length],
            avatar: avatars[i % avatars.length],
            gender: i % 2 === 0 ? 'male' : 'female',
            birthday: `199${i % 10}/${(i % 12) + 1}/${(i % 28) + 1}`,
            address: `北京市朝阳区${i + 1}号`,
            explain: explains[i % explains.length],
            about: '',
            email: `user${id}@example.com`,
            phone: `1380000${1000 + id}`,
            location: this.getRandomLocation()
          })
        }
      }
      this.generatedNearbyPeople = nearby
    },
    getDistance(user) {
      if (!user.location) return '未知'
      const R = 6371
      const dLat = this.toRad(user.location.lat - this.myLocation.lat)
      const dLng = this.toRad(user.location.lng - this.myLocation.lng)
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(this.toRad(this.myLocation.lat)) * Math.cos(this.toRad(user.location.lat)) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      const distance = R * c
      return distance.toFixed(2)
    },
    toRad(deg) {
      return deg * (Math.PI / 180)
    },
    getGenderText(gender) {
      const genderMap = {
        male: '男',
        female: '女',
        unknown: '未知'
      }
      return genderMap[gender] || '未知'
    },
    isFriend(userId) {
      return this.data.friends.some(f => f._id === userId) || userId === 0
    },
    showUserProfile(user) {
      if (user._id === 0) return
      this.selectedUser = user
      this.showProfileDialog = true
    },
    addAsFriend() {
      if (!this.selectedUser) return
      if (this.isFriend(this.selectedUser._id)) {
        alert('已经是好友了')
        return
      }
      this.$store.commit('addFriend', {
        name: this.selectedUser.name,
        qq: this.selectedUser._id.toString()
      })
      this.generatedNearbyPeople = this.generatedNearbyPeople.filter(u => u._id !== this.selectedUser._id)
      alert('添加成功')
      this.showProfileDialog = false
    },
    startChat() {
      if (!this.selectedUser) return
      this.$store.commit('getActiveId', { activeId: this.selectedUser._id })
      this.$store.commit('showDialog')
      this.showProfileDialog = false
      this.closeNearby()
    },
    sendMessageToStranger() {
      if (!this.selectedUser) return
      this.strangerMessage = ''
      this.showStrangerMessageDialog = true
    },
    sendStrangerMessage() {
      if (!this.selectedUser || !this.strangerMessage.trim()) return

      const strangerMessages = JSON.parse(localStorage.getItem('strangerMessages') || '{}')
      if (strangerMessages[this.selectedUser._id]) {
        alert('您已向该用户发送过一条消息，不能再发送了')
        return
      }

      strangerMessages[this.selectedUser._id] = {
        message: this.strangerMessage,
        time: new Date().toLocaleString(),
        to: this.selectedUser.name
      }
      localStorage.setItem('strangerMessages', JSON.stringify(strangerMessages))

      alert('消息已发送')
      this.strangerMessage = ''
      this.showStrangerMessageDialog = false
      this.showProfileDialog = false
    }
  }
}
</script>

<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'
.nearby
  position: absolute
  top: 0
  left: 0
  width: 100%
  height: 100vh
  background: color-g
  z-index: 200
  
  .mu-appbar
    background: #2e2c6b
    
  .map-container
    height: 40vh
    background: #e8f5e9
    position: relative
    overflow: hidden
    
    .map-placeholder
      width: 100%
      height: 100%
      position: relative
      background-image: linear-gradient(0deg, transparent 24%, rgba(0,0,0,.05) 25%, rgba(0,0,0,.05) 26%, transparent 27%, transparent 74%, rgba(0,0,0,.05) 75%, rgba(0,0,0,.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(0,0,0,.05) 25%, rgba(0,0,0,.05) 26%, transparent 27%, transparent 74%, rgba(0,0,0,.05) 75%, rgba(0,0,0,.05) 76%, transparent 77%, transparent)
      background-size: 50px 50px
      
      .user-marker
        position: absolute
        transform: translate(-50%, -50%)
        text-align: center
        cursor: pointer
        
        .mu-avatar
          border: 3px solid #fff
          box-shadow: 0 2px 4px rgba(0,0,0,0.3)
          
        .user-name
          font-size: 12px
          color: #333
          background: rgba(255,255,255,0.9)
          padding: 2px 6px
          border-radius: 4px
          margin-top: 4px
          white-space: nowrap
          
  .nearby-btn
    margin: 16px
    width: calc(100% - 32px)
    
  .nearby-people
    background: #fff
    margin: 0 16px
    border-radius: 8px
    box-shadow: 0 2px 8px rgba(0,0,0,0.1)
    
    .distance
      color: #666
      font-size: 14px
      
  .user-profile
    .profile-header
      display: flex
      align-items: center
      padding: 16px
      border-bottom: 1px solid #eee
      
      .profile-info
        margin-left: 16px
        
        h3
          margin: 0
          font-size: 18px
          color: #333
          
        p
          margin: 4px 0 0
          font-size: 14px
          color: #666
          
    .profile-details
      .mu-list-item
        background: #fafafa
        
    .profile-actions
      display: flex
      gap: 12px
      padding: 16px
      justify-content: center
      
  .stranger-message-form
    padding: 16px
    
    .message-warning
      color: #f44336
      font-size: 14px
      margin-bottom: 16px
      
    .message-actions
      display: flex
      justify-content: flex-end
      gap: 8px
      margin-top: 16px
      
    .already-sent
      color: #f44336
      font-size: 12px
      margin-top: 8px
</style>
