<template>
  <div>
    <div v-if="filteredMessages.length === 0 && searchKeyword" class="no-result">
      没有找到匹配的消息
    </div>
    <div class="dialogue"
         v-for="item of filteredMessages">
      <mu-list-item :disableRipple="true">
        <mu-avatar :src="item._id===0?userData.self.avatar:userData.friend.avatar"
                   :slot="item._id===0?'rightAvatar':'leftAvatar'" />
        <span :slot="item._id===0?'after':'title'">
                    <span v-if="!item.isImage" class="content" style="color: rgba(0, 0, 0, .9)">
                      <span v-if="searchKeyword" v-html="highlightSearch(item.message)"></span>
                      <span v-else>{{item.message}}</span>
                    </span>
                    <img v-else class="content image" :src="item.message" alt="图片消息">
                    <span v-if="item._id === 0" class="read-status" :class="{ 'read': item.read }">
                        {{ item.read ? '已读' : '未读' }}
                    </span>
        </span>
      </mu-list-item>
    </div>
  
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
export default {
  name: 'dialogue',
  props: ['userData', 'searchKeyword'],
  computed: {
    ...mapGetters(['nowMessageList']),
    // 获取到当前的聊天记录
    messageList_x() {
      // 赛选信息
      let message = this.nowMessageList.filter(x => x._id === this.userData.friend._id)[0]
      return message.list
    },
    // 过滤后的消息列表
    filteredMessages() {
      if (!this.searchKeyword) {
        return this.messageList_x
      }
      const keyword = this.searchKeyword.toLowerCase()
      return this.messageList_x.filter(msg => {
        if (msg.isImage) return false
        return msg.message.toLowerCase().includes(keyword)
      })
    }
  },
  methods: {
    // 高亮搜索关键词
    highlightSearch(text) {
      if (!this.searchKeyword) return text
      const keyword = this.searchKeyword
      const regex = new RegExp(`(${keyword})`, 'gi')
      return text.replace(regex, '<span class="highlight">$1</span>')
    }
  },
  updated() {
    this.$emit('scrollC')
  }
}
</script>
<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'
.dialogue
  margin-top: 10px
  font-size: 16px
  background: color-g
  .content
    display: inline-block
    padding: 1.5vh
    background: #fff
  .image
    max-width: 200px
    max-height: 200px
    padding: 0
    background: none
.read-status
    font-size: 12px
    color: #999
    margin-left: 5px
    &.read
        color: #4CAF50
.highlight
    background-color: #FFEB3B
    padding: 0 2px
.no-result
    text-align: center
    padding: 20px
    color: #999
    font-size: 14px
</style>
