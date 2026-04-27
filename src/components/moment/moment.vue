<template>
  <div class="moment-container" :style="containerStyle">
    <mu-appbar title="动态" :zDepth="2">
      <mu-icon-button icon="arrow_back" slot="left" @click="closeMoment" />
      <mu-icon-button icon="add" slot="right" @click="openPublish" />
      <mu-icon-button icon="settings" slot="right" @click="openSettings" />
    </mu-appbar>

    <div class="content-area">
      <div class="user-header" :style="headerStyle">
        <div class="header-avatar">
          <mu-avatar :src="selfAvatar" :size="60" />
          <span class="user-name">{{ selfName }}</span>
        </div>
        <div class="motto" v-if="userSettings.motto">
          "{{ userSettings.motto }}"
        </div>
      </div>

      <div class="moments-list">
        <div v-if="moments.length === 0" class="empty-state">
          <mu-icon value="chat_bubble_outline" color="#ccc" :size="48"/>
          <p>还没有空间动态</p>
          <p class="hint">点击右上角 + 发布第一条动态</p>
        </div>
        <div v-else class="moment-item" v-for="moment in moments" :key="moment._id">
          <div class="moment-header">
            <mu-avatar :src="moment.userAvatar" :size="40" />
            <div class="moment-user-info">
              <span class="moment-user-name">{{ moment.userName }}</span>
              <span class="moment-time">{{ moment.createTime }}</span>
            </div>
            <mu-icon-button v-if="moment.userId === 0" icon="delete" @click="confirmDeleteMoment(moment._id)" />
          </div>
          <div class="moment-content">
            <p>{{ moment.content }}</p>
            <div v-if="moment.images && moment.images.length > 0" class="moment-images">
              <img v-for="(img, idx) in moment.images" :key="idx" :src="img" @click="previewImage(img)" />
            </div>
          </div>
          <div class="moment-actions">
            <mu-button flat icon="favorite" :color="isLiked(moment) ? 'red' : 'grey'" @click="toggleLike(moment._id)">
              <span v-if="moment.likes.length > 0">{{ moment.likes.length }}</span>
            </mu-button>
            <mu-button flat icon="chat_bubble_outline" @click="showCommentInput(moment._id)">
              <span v-if="moment.comments.length > 0">{{ moment.comments.length }}</span>
            </mu-button>
            <mu-button flat icon="share" @click="shareMoment(moment)">转发</mu-button>
          </div>
          <div v-if="moment.likes.length > 0" class="moment-likes" @click="toggleLike(moment._id)">
            <mu-icon value="favorite" :size="14" color="red" />
            <span class="likes-text">{{ getLikeNames(moment.likes) }}</span>
          </div>
          <div v-if="moment.comments.length > 0" class="moment-comments">
            <div v-for="comment in moment.comments" :key="comment._id" class="comment-item">
              <span class="comment-user">{{ comment.userName }}:</span>
              <span class="comment-content">{{ comment.content }}</span>
              <mu-icon-button v-if="comment.userId === 0" icon="close" :size="16" @click="deleteComment(moment._id, comment._id)" />
            </div>
          </div>
          <div v-if="activeCommentMoment === moment._id" class="comment-input-area">
            <mu-text-field v-model="commentContent" hintText="写评论..." fullWidth @keyup.enter.native="submitComment(moment._id)" />
            <mu-button color="primary" @click="submitComment(moment._id)">发送</mu-button>
          </div>
        </div>
      </div>
    </div>

    <mu-dialog :open="publishDialog" title="发布空间动态" @close="closePublish" dialogClass="publish-dialog">
      <div class="publish-content">
        <mu-text-field 
          v-model="publishContent" 
          hintText="此刻的想法..." 
          multiLine 
          rows="3" 
          fullWidth 
        />
        <div class="publish-actions">
          <mu-button flat icon="photo_camera" @click="selectImage">
            <span>添加图片</span>
          </mu-button>
          <input ref="imageInput" type="file" accept="image/*" multiple style="display: none" @change="handleImageSelect" />
        </div>
        <div v-if="selectedImages.length > 0" class="image-preview-list">
          <div v-for="(img, idx) in selectedImages" :key="idx" class="image-preview-item">
            <img :src="img" />
            <mu-icon-button icon="close" @click="removeImage(idx)" />
          </div>
        </div>
      </div>
      <mu-button slot="actions" flat @click="closePublish">取消</mu-button>
      <mu-button slot="actions" flat color="primary" @click="submitPublish">发布</mu-button>
    </mu-dialog>

    <mu-dialog :open="settingsDialog" title="空间设置" @close="closeSettings" dialogClass="settings-dialog">
      <div class="settings-content">
        <div class="setting-item">
          <span class="setting-label">背景图片</span>
          <mu-button flat icon="photo" @click="selectBackground">更换背景</mu-button>
          <input ref="bgInput" type="file" accept="image/*" style="display: none" @change="handleBackgroundSelect" />
          <div v-if="userSettings.backgroundImage" class="bg-preview">
            <img :src="userSettings.backgroundImage" />
            <mu-button flat color="error" @click="clearBackground">清除背景</mu-button>
          </div>
        </div>
        <div class="setting-item">
          <span class="setting-label">座右铭</span>
          <mu-text-field v-model="tempMotto" hintText="写下你的座右铭..." fullWidth />
        </div>
      </div>
      <mu-button slot="actions" flat @click="closeSettings">取消</mu-button>
      <mu-button slot="actions" flat color="primary" @click="saveSettings">保存</mu-button>
    </mu-dialog>

    <mu-dialog :open="shareDialog" title="转发给好友" @close="closeShare" dialogClass="share-dialog">
      <div class="share-content">
        <div class="share-preview" v-if="activeMoment">
          <span class="share-preview-text">{{ activeMoment.content }}</span>
          <div v-if="activeMoment.images && activeMoment.images.length > 0" class="share-preview-imgs">
            <img v-for="(img, idx) in activeMoment.images.slice(0, 3)" :key="idx" :src="img" />
          </div>
        </div>
        <mu-list>
          <mu-list-item v-for="friend in friends" :key="friend._id" @click="selectFriendToShare(friend)">
            <mu-avatar :src="friend.avatar" slot="leftAvatar" />
            <span>{{ friend.name }}</span>
          </mu-list-item>
        </mu-list>
      </div>
      <mu-button slot="actions" flat @click="closeShare">取消</mu-button>
    </mu-dialog>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'
export default {
  name: 'moment',
  data() {
    return {
      publishDialog: false,
      settingsDialog: false,
      shareDialog: false,
      publishContent: '',
      selectedImages: [],
      commentContent: '',
      activeCommentMoment: null,
      tempMotto: '',
      shareText: ''
    }
  },
  computed: {
    ...mapState(['data', 'moments', 'userSettings', 'activeMoment']),
    selfName() {
      return this.data.self.name || '我'
    },
    selfAvatar() {
      return this.data.self.avatar || '/static/images/avatar.jpg'
    },
    friends() {
      return this.data.friends || []
    },
    containerStyle() {
      return this.userSettings.backgroundImage ? {
        backgroundImage: `url(${this.userSettings.backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      } : {}
    },
    headerStyle() {
      return this.userSettings.backgroundImage ? {
        background: 'rgba(0,0,0,0.2)'
      } : {}
    }
  },
  methods: {
    ...mapMutations(['showMoment', 'showPublishMoment', 'showShareMoment', 'showSpaceSettings', 'addMoment', 'deleteMoment', 'toggleLike', 'addComment', 'deleteComment', 'updateUserSettings', 'setActiveMoment', 'changeList']),
    closeMoment() {
      this.$store.commit('showMoment', false)
    },
    openPublish() {
      this.publishContent = ''
      this.selectedImages = []
      this.publishDialog = true
    },
    closePublish() {
      this.publishDialog = false
    },
    openSettings() {
      this.tempMotto = this.userSettings.motto || ''
      this.settingsDialog = true
    },
    closeSettings() {
      this.settingsDialog = false
    },
    selectImage() {
      this.$refs.imageInput.click()
    },
    handleImageSelect(e) {
      const files = e.target.files
      if (files && files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          const file = files[i]
          const reader = new FileReader()
          reader.onload = (e) => {
            this.selectedImages.push(e.target.result)
          }
          reader.readAsDataURL(file)
        }
      }
      e.target.value = ''
    },
    removeImage(idx) {
      this.selectedImages.splice(idx, 1)
    },
    submitPublish() {
      if (!this.publishContent.trim() && this.selectedImages.length === 0) {
        alert('请输入内容或添加图片')
        return
      }
      this.$store.commit('addMoment', {
        content: this.publishContent,
        images: [...this.selectedImages]
      })
      this.closePublish()
    },
    isLiked(moment) {
      return moment.likes.includes(0)
    },
    toggleLike(momentId) {
      this.$store.commit('toggleLike', {
        momentId,
        userId: 0
      })
    },
    getLikeNames(likeIds) {
      const names = []
      if (likeIds.includes(0)) {
        names.push(this.selfName)
      }
      this.friends.forEach(friend => {
        if (likeIds.includes(friend._id)) {
          names.push(friend.name)
        }
      })
      return names.join('、')
    },
    showCommentInput(momentId) {
      this.activeCommentMoment = this.activeCommentMoment === momentId ? null : momentId
      this.commentContent = ''
    },
    submitComment(momentId) {
      if (!this.commentContent.trim()) {
        return
      }
      this.$store.commit('addComment', {
        momentId,
        content: this.commentContent
      })
      this.commentContent = ''
      this.activeCommentMoment = null
    },
    deleteComment(momentId, commentId) {
      if (confirm('确定删除此评论？')) {
        this.$store.commit('deleteComment', {
          momentId,
          commentId
        })
      }
    },
    confirmDeleteMoment(momentId) {
      if (confirm('确定删除此动态？')) {
        this.$store.commit('deleteMoment', { _id: momentId })
      }
    },
    previewImage(img) {
    },
    selectBackground() {
      this.$refs.bgInput.click()
    },
    handleBackgroundSelect(e) {
      const file = e.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          this.$store.commit('updateUserSettings', {
            backgroundImage: e.target.result
          })
        }
        reader.readAsDataURL(file)
      }
      e.target.value = ''
    },
    clearBackground() {
      this.$store.commit('updateUserSettings', {
        backgroundImage: ''
      })
    },
    saveSettings() {
      this.$store.commit('updateUserSettings', {
        motto: this.tempMotto
      })
      this.closeSettings()
    },
    shareMoment(moment) {
      this.$store.commit('setActiveMoment', moment)
      this.shareDialog = true
    },
    closeShare() {
      this.shareDialog = false
      this.$store.commit('setActiveMoment', null)
    },
    selectFriendToShare(friend) {
      if (!this.activeMoment) return
      const shareMessage = `[转发动态] ${this.activeMoment.userName}: ${this.activeMoment.content}`
      this.$store.commit('changeList', {
        _id: friend._id,
        message: shareMessage,
        self: true
      })
      this.closeShare()
      alert(`已转发给 ${friend.name}`)
    }
  }
}
</script>

<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.moment-container
  position: fixed
  top: 0
  left: 0
  width: 100vw
  height: 100vh
  background: color-g
  z-index: 200
  overflow-y: auto

  .content-area
    padding-top: 56px

  .user-header
    position: relative
    padding: 20px
    background: #f5f5f5
    border-bottom: 1px solid #eee

    .header-avatar
      display: flex
      align-items: center
      gap: 15px

      .user-name
        font-size: 18px
        font-weight: bold
        color: #333

    .motto
      margin-top: 10px
      font-size: 14px
      color: #666
      font-style: italic

  .moments-list
    padding: 10px

    .empty-state
      text-align: center
      padding: 50px 20px
      color: #999

      p
        margin-top: 15px

      .hint
        font-size: 12px
        color: #bbb

    .moment-item
      background: #fff
      border-radius: 8px
      margin-bottom: 10px
      padding: 15px
      box-shadow: 0 1px 3px rgba(0,0,0,0.1)

      .moment-header
        display: flex
        align-items: center

        .moment-user-info
          flex: 1
          margin-left: 10px
          display: flex
          flex-direction: column

          .moment-user-name
            font-size: 15px
            color: #333
            font-weight: 500

          .moment-time
            font-size: 12px
            color: #999
            margin-top: 2px

      .moment-content
        margin-top: 10px
        color: #333
        line-height: 1.6

        .moment-images
          display: grid
          grid-template-columns: repeat(3, 1fr)
          gap: 5px
          margin-top: 10px

          img
            width: 100%
            aspect-ratio: 1
            object-fit: cover
            border-radius: 4px
            cursor: pointer

      .moment-actions
        display: flex
        justify-content: flex-start
        gap: 10px
        margin-top: 10px
        padding-top: 10px
        border-top: 1px solid #f0f0f0

      .moment-likes
        display: flex
        align-items: center
        gap: 5px
        margin-top: 10px
        padding: 8px
        background: #f9f9f9
        border-radius: 4px

        .likes-text
          font-size: 13px
          color: #666

      .moment-comments
        margin-top: 10px

        .comment-item
          display: flex
          align-items: center
          padding: 5px 0
          font-size: 13px

          .comment-user
            font-weight: 500
            color: #576b95
            margin-right: 5px

          .comment-content
            color: #333

      .comment-input-area
        display: flex
        align-items: center
        gap: 10px
        margin-top: 10px
        padding-top: 10px
        border-top: 1px solid #f0f0f0

        .mu-text-field
          flex: 1

.publish-dialog
  .publish-content
    padding: 10px

    .publish-actions
      margin: 10px 0

    .image-preview-list
      display: grid
      grid-template-columns: repeat(3, 1fr)
      gap: 10px
      margin-top: 10px

      .image-preview-item
        position: relative
        aspect-ratio: 1

        img
          width: 100%
          height: 100%
          object-fit: cover
          border-radius: 4px

        .mu-icon-button
          position: absolute
          top: -8px
          right: -8px
          background: #fff
          border-radius: 50%

.settings-dialog
  .settings-content
    padding: 10px

    .setting-item
      margin-bottom: 20px

      .setting-label
        display: block
        font-size: 14px
        color: #666
        margin-bottom: 10px

      .bg-preview
        margin-top: 10px

        img
          max-width: 100%
          max-height: 150px
          border-radius: 4px

.share-dialog
  .share-content
    .share-preview
      padding: 10px
      background: #f9f9f9
      border-radius: 8px
      margin-bottom: 10px

      .share-preview-text
        font-size: 14px
        color: #333

      .share-preview-imgs
        display: flex
        gap: 5px
        margin-top: 8px

        img
          width: 60px
          height: 60px
          object-fit: cover
          border-radius: 4px
</style>
