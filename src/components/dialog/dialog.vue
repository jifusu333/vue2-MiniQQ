<template>
  <div class="dialog">
    <mu-appbar :title="userData.self.name"
               :zDepth="0">
      <mu-icon-button icon="arrow_back"
                      slot="left"
                      @click="showDialog_x" />
      <div class="right-top" slot="right">
        <mu-icon-button icon="videocam" />
        <mu-icon-button icon="call" />
        <mu-icon-button icon="search" @click="toggleSearch" />
        <mu-icon-button icon="person" @click="showPersonindex_x" />
      </div>
    </mu-appbar>
    
    <!--搜索框-->
    <div v-if="showSearch" class="search-container">
      <mu-text-field
        hintText="搜索聊天记录"
        v-model="searchKeyword"
        @keyup.enter.native="searchMessages"
        @input="searchMessages"
        fullWidth
        style="margin: 10px"
      />
    </div>
  
    <!--对话内容-->
    <div>
      <div class="patch-1"></div>
      <my-dialogue :userData="userData"
                   :searchKeyword="searchKeyword"
                   class="dialogue"
                   @scrollC="scrollC"></my-dialogue>
      <div class="patch-2"></div>
      <!--锚点-->
      <a name="1"
         href="#1"
         ref="end"
         style="height:0;color:rgba(0,0,0,0)">.</a>
    </div>
  
    <div class="footer"
         ref="footer">
      <div class="top">
        <mu-text-field hintText="输入文字"
                       v-model="value"
                       @focus="focus"
                       @blur="blur"
                       @keyup.enter.native="sendValue"
                        />

        <mu-icon-button icon="send"
                        @click="sendValue"   />
      </div>
      <div class="bottom">
        <mu-icon-button icon="mic_none" />
        <mu-icon-button icon="photo_size_select_actual" @click="selectImage" />
        <mu-icon-button icon="tag_faces" @click="toggleEmoji" />
        <mu-icon-button icon="switch_video" />
        <mu-icon-button icon="cloud_queue" />
        <mu-icon-button icon="photo_camera" />
        <mu-icon-button icon="folder_open" />
      </div>
      <!-- 隐藏的文件输入 -->
      <input type="file" ref="fileInput" accept="image/*" style="display: none" @change="handleImageSelect">
      
      <!-- 表情选择面板 -->
      <div v-if="showEmoji" class="emoji-panel">
        <div class="emoji-grid">
          <span v-for="(emoji, index) in emojis" :key="index" class="emoji-item" @click="selectEmoji(emoji)">{{emoji}}</span>
        </div>
      </div>
    </div>
  
  </div>
</template>
<script>
import { mapState, mapMutations } from 'vuex'
import myDialogue from './dialogue'

export default {
  name: 'dialog',
  components: {
    myDialogue
  },
  data() {
    return {
      value: '',
      timer: {},
      showEmoji: false,
      showSearch: false,
      searchKeyword: '',
      emojis: [
        '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣',
        '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰',
        '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜',
        '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏',
        '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣',
        '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠',
        '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨',
        '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥'
      ]
    }
  },
  computed: {
    ...mapState({
      self: state => state.data.self,
      headerTitle: 'headerTitle'
    }),
    userData() {
      return {
        self: this.self,
        friend: this.$store.getters.friend
      }
    }
  },
  methods: {
    ...mapMutations(['showDialog', 'getActiveId', 'showPersonindex']),
    showDialog_x() {
      this.showDialog()
      this.getActiveId({ activeId: 0 })
      this.$router.push(this.headerTitle)
    },
    showPersonindex_x() {
      this.showDialog()
      this.showPersonindex()
      this.$router.push(this.headerTitle)
    },
    sendValue() {
      if (this.value.length) {
        this.$store.dispatch('sendValue', {
          _id: this.userData.friend._id,
          message: this.value,
          that: this
        })
      } else {
        console.log('不能为空')
      }
      this.value = ''
    },
    // 监听子组件事件
    scrollC() {
      // 取巧的方法，每次组件更新后模拟点击，破坏性的修改哈希值，但是简便（此处可以修改为正常控制滚动条）
      this.$refs.end.click()
    },
    // 输入框获得焦点时触发
    focus() {
      this.timer.T = setInterval(() => {
        // 完美解决输入框被软键盘遮挡
        this.$refs.footer.scrollIntoView(false)
      }, 200)
    },
    blur() {
      // 输入框失去焦点时清除定时器
      clearInterval(this.timer.T)
    },
    // 选择图片
    selectImage() {
      this.$refs.fileInput.click()
    },
    // 处理图片选择
    handleImageSelect(e) {
      const file = e.target.files[0]
      if (file) {
        // 读取图片文件并转换为base64
        const reader = new FileReader()
        reader.onload = (e) => {
          const imageData = e.target.result
          // 发送图片消息
          this.$store.dispatch('sendValue', {
            _id: this.userData.friend._id,
            message: imageData,
            isImage: true,
            that: this
          })
          // 保存图片到相册
          this.$store.commit('addToAlbum', {
            imageData,
            time: new Date().toLocaleString()
          })
        }
        reader.readAsDataURL(file)
      }
    },
    // 切换表情面板
    toggleEmoji() {
      this.showEmoji = !this.showEmoji
    },
    // 选择表情
    selectEmoji(emoji) {
      this.value += emoji
    },
    // 切换搜索框
    toggleSearch() {
      this.showSearch = !this.showSearch
      if (!this.showSearch) {
        this.searchKeyword = ''
      }
    },
    // 搜索聊天记录
    searchMessages() {
      // 搜索逻辑由子组件处理
    }
  }
}
</script>
<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.dialog
  z-index: 999
  top: 0
  left: 0
  width: 100vw
  height: 100vh
  background: color-g
  .patch-1
    height: 60px
  .patch-2
    height: 90px
    background: color-g
  .mu-appbar
    position: fixed
    top: 0
    left: 0
    width: 100%
    background: color-w
    color: color-b
  .dialogue
    width: 100%
  .footer
    position: fixed
    bottom: 0
    left: 0
    width: 100%
    min-height: 90px
    text-align: center
    background: color-w
    .top
      display: flex
      justify-content: center
      padding: 0 10px
      .mu-icon-button
        display: inline-block
        margin-left: 18px
        vertical-align: top
    .bottom
      margin-top: -14px
      color:rgba(0,0,0,.3)  
  .emoji-panel
    position: fixed
    bottom: 90px
    left: 0
    width: 100%
    background: color-w
    padding: 10px
    border-top: 1px solid rgba(0,0,0,.1)
  .emoji-grid
    display: grid
    grid-template-columns: repeat(8, 1fr)
    gap: 10px
  .emoji-item
    font-size: 24px
    text-align: center
    cursor: pointer
    padding: 5px
    &:hover
      background: rgba(0,0,0,.1)
      border-radius: 4px

</style>
