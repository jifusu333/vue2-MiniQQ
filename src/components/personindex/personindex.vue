<template>
  <div class="index">
    <div class="top"
         :style="{backgroundImage: `url(${userData.avatar})`}">
  
      <mu-appbar title="个人信息"
                 :zDepth="0">
        <mu-icon-button icon="arrow_back"
                        slot="left"
                        @click="showPersonindex_x" />
        <div class="right-top"
             slot="right">
          <mu-icon-button icon="more_vert" />
        </div>
      </mu-appbar>
  
      <div class="c">
        <mu-avatar :src="userData.avatar"
                   :size="96" />
        <div class="name-container">
          <span v-if="!showRemarkInput && activeId !== 0" class="name">{{userData.name}}</span>
          <div v-else-if="activeId !== 0" class="remark-input-container">
            <mu-text-field v-model="remark" hintText="输入备注名称" />
            <mu-button color="primary" @click="saveRemark">保存</mu-button>
            <mu-button @click="cancelRemark">取消</mu-button>
          </div>
          <span v-else-if="!showSelfEdit" class="name">{{userData.name}}</span>
          <div v-else class="self-edit-container">
            <mu-text-field v-model="selfName" hintText="输入用户名" />
            <mu-button color="primary" @click="saveSelfInfo">保存</mu-button>
            <mu-button @click="cancelSelfEdit">取消</mu-button>
          </div>
          <mu-icon-button v-if="activeId !== 0" icon="edit" class="edit-icon" @click="editRemark" />
          <mu-icon-button v-else icon="edit" class="edit-icon" @click="editSelfInfo" />
          <mu-icon-button v-if="activeId !== 0" :icon="isFavorite ? 'star' : 'star_border'" class="favorite-icon" @click="toggleFavoriteStatus" :color="isFavorite ? '#FFD700' : '#fff'" />
          <div v-if="showAvatarUpload" class="avatar-upload-container">
            <input type="file" ref="avatarInput" accept="image/*" style="display: none" @change="handleAvatarUpload">
            <mu-button @click="selectAvatar">选择头像</mu-button>
          </div>
        </div>
      </div>
      <mu-tabs :value="activeTab"
               @change="handleTabChange">
        <mu-tab value="tab1"
                title="基本信息" />
        <mu-tab value="tab2"
                title="详细资料" />
        <mu-tab value="tab3"
                title="更多" />
      </mu-tabs>
    </div>
    <div class="content">
      <div class="item">
        <div v-if="activeTab === 'tab1'">
          <mu-list-item title="电话"
                        :describeText="userData.phone"
                        disabled>
            <mu-icon value="voicemail"
                     color="#2e2c6b"
                     slot="left" />
          </mu-list-item>
        </div>
      </div>
  
      <div class="item">
        <div v-if="activeTab === 'tab1'">
          <mu-list-item title="地区"
                        :describeText="userData.address"
                        disabled>
            <mu-icon value="location_on"
                     color="#2e2c6b"
                     slot="left" />
          </mu-list-item>
        </div>
      </div>
  
      <div class="item">
        <div v-if="activeTab === 'tab1'">
          <mu-list-item title="生日"
                        :describeText="userData.birthday"
                        disabled>
            <mu-icon value="cake"
                     color="#2e2c6b"
                     slot="left" />
          </mu-list-item>
        </div>
      </div>
  
      <div v-if="activeTab === 'tab2'">
        <h1>制作中....</h1>
      </div>
      <div v-if="activeTab === 'tab3'">
        <h1>未完待续....</h1>
      </div>
    </div>
  
    <mu-tabs class="bottom" >
      <mu-tab value="tab1"
              icon="videocam" />
      <mu-tab value="tab2"
              icon="phone" color="#f00"/>
      <mu-tab value="tab3"
              icon="chat_bubble"
              @click="showDialog_x" />
    </mu-tabs>
  
  </div>
</template>
<script>
import { mapState, mapGetters, mapMutations } from 'vuex'
export default {
  name: 'personindex',
  data() {
    return {
      activeTab: 'tab1',
      showRemarkInput: false,
      remark: '',
      showSelfEdit: false,
      selfName: '',
      showAvatarUpload: false
    }
  },
  computed: {
    ...mapState(['activeId', 'data']),
    ...mapGetters(['friend', 'isFavorite']),
    userData() {
      // 判断是否有当前活跃的friend，没有的话就获取自己的数据，展示个人页面，有的话就展示当前活跃朋友的页面
      if (this.activeId === 0) {
        return this.data.self
      } else {
        return this.friend
      }
    },
    isFavorite() {
      return this.activeId !== 0 && this.$store.getters.isFavorite(this.activeId)
    }
  },
  methods: {
    ...mapMutations(['getActiveId', 'showPersonindex', 'showDialog', 'toggleFavorite']),
    handleTabChange(val) {
      this.activeTab = val
    },
    showPersonindex_x() {
      this.getActiveId({ activeId: 0 })
      this.showPersonindex()
    },
    showDialog_x() {
      // 判定打开的是不是自己的主页，如果是则无法点击对话
      if (this.activeId !== 0) {
        this.showDialog()
        this.showPersonindex()
      }
    },
    // 切换收藏状态
    toggleFavoriteStatus() {
      if (this.activeId !== 0) {
        this.toggleFavorite({ _id: this.activeId })
      }
    },
    // 编辑备注
    editRemark() {
      this.remark = this.userData.name
      this.showRemarkInput = true
    },
    // 保存备注
    saveRemark() {
      if (this.remark) {
        // 调用mutation来更新好友的备注
        this.$store.commit('updateFriendRemark', {
          _id: this.activeId,
          remark: this.remark
        })
        this.showRemarkInput = false
      }
    },
    // 取消编辑备注
    cancelRemark() {
      this.showRemarkInput = false
    },
    // 编辑个人信息
    editSelfInfo() {
      this.selfName = this.userData.name
      this.showSelfEdit = true
      this.showAvatarUpload = true
    },
    // 保存个人信息
    saveSelfInfo() {
      if (this.selfName) {
        // 调用mutation来更新个人信息
        this.$store.commit('updateSelfInfo', {
          name: this.selfName
        })
        this.showSelfEdit = false
        this.showAvatarUpload = false
      }
    },
    // 取消编辑个人信息
    cancelSelfEdit() {
      this.showSelfEdit = false
      this.showAvatarUpload = false
    },
    // 选择头像
    selectAvatar() {
      this.$refs.avatarInput.click()
    },
    // 处理头像上传
    handleAvatarUpload(e) {
      const file = e.target.files[0]
      if (file) {
        // 读取图片文件并转换为base64
        const reader = new FileReader()
        reader.onload = (e) => {
          const avatarData = e.target.result
          // 调用mutation来更新头像
          this.$store.commit('updateSelfInfo', {
            avatar: avatarData
          })
        }
        reader.readAsDataURL(file)
      }
    }
  }
}
</script>
<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'
.icons
  color:#f00
.index
  position: absolute
  z-index: 102
  top: 0
  left: 0
  width: 100%
  height: 100vh
  background: color-g
  .top
    position: relative
    height: 38vh
    // background-image: url('./avatar.jpg')
    background-size: cover
    .c
      position: absolute
      z-index: 1
      width: 100%
      text-align: center
      .name-container
        position: relative
        display: inline-block
        .name
          display: block
          margin-top: 4px
          font-size: 1.6em
          color: #fff
        .edit-icon
          position: absolute
          top: 50%
          right: -30px
          transform: translateY(-50%)
          color: #fff
        .favorite-icon
          position: absolute
          top: 50%
          right: -60px
          transform: translateY(-50%)
        .remark-input-container
          margin-top: 10px
          display: flex
          flex-direction: column
          align-items: center
          gap: 10px
          .mu-text-field
            width: 200px
            background: rgba(255,255,255,0.9)
          .mu-button
            margin: 0 5px
        .self-edit-container
          margin-top: 10px
          display: flex
          flex-direction: column
          align-items: center
          gap: 10px
          .mu-text-field
            width: 200px
            background: rgba(255,255,255,0.9)
          .mu-button
            margin: 0 5px
        .avatar-upload-container
          margin-top: 10px
          text-align: center
          .mu-button
            background: rgba(255,255,255,0.9)
            color: #2e2c6b
    &:after
      position: absolute
      top: 0
      left: 0
      width: 100%
      height: 100%
      background: rgba(0,0,88,.5)
      content: ''
    .mu-appbar
      position: relative
      z-index:1
      background:rgba(0,0,0,0)
    .mu-tabs
      position: absolute
      bottom: 0
      left: 0
      z-index: 1
      background:rgba(0,0,0,0)
  .content
    .item
      margin-top: 6px
      margin-left: 20px
  .bottom
    position: absolute
    left: 0
    bottom: 0
    background: color-w
</style>
