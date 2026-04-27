<template>

  <div id="app">
    <!--头部导航-->
    <div class="container-top">
      <!--弹出层控制按钮-左边框弹出-->
      <div class="drawer"
           @click="showSidebar(true)"></div>
      <top-nav></top-nav>
    </div>
    <!--内容-->
    <div class="container-content">
      <div class="patch"></div>
      <router-view></router-view>
      <div class="patch"></div>
    </div>
    <!--尾部tab-->
    <div class="container-bottom">
      <bottom-tab class="tab"></bottom-tab>
    </div>

    <!--主页左侧弹出层-->
    <!--此处加z-index，防止弹出时被遮罩层遮挡-->
    <my-sidebar style="z-index: 20141224;"></my-sidebar>
    <!--对话界面-->
    <my-dialog class="my-dialog"
               v-if="dialog"></my-dialog>
    <!--个人主页-->
    <my-personindex class="my-personindex"
                    v-if="personindex"></my-personindex>
    <!--搜索-->
    <my-search v-if="search"></my-search>

    <!--相册界面-->
    <div class="album-dialog" v-if="albumDialog">
      <mu-appbar title="相册" :zDepth="2">
        <mu-icon-button icon="arrow_back" slot="left" @click="closeAlbum" />
      </mu-appbar>
      <div class="album-content">
        <div v-if="album.length === 0" class="empty-state">
          <mu-icon value="photo_library" color="#ccc" :size="64"/>
          <p>还没有照片</p>
        </div>
        <div v-else class="album-grid">
          <div v-for="photo in album" :key="photo._id" class="photo-item">
            <img :src="photo.imageData" @click="previewPhoto(photo)"/>
            <span class="photo-time">{{photo.time}}</span>
          </div>
        </div>
      </div>
    </div>

    <!--收藏界面-->
    <div class="favorites-dialog" v-if="favoritesDialog">
      <mu-appbar title="收藏" :zDepth="2">
        <mu-icon-button icon="arrow_back" slot="left" @click="closeFavorites" />
      </mu-appbar>
      <div class="favorites-content">
        <div v-if="favoriteFriends.length === 0" class="empty-state">
          <mu-icon value="star_border" color="#ccc" :size="64"/>
          <p>还没有收藏的好友</p>
          <p class="hint">在好友详情页点击星标可以收藏好友</p>
        </div>
        <mu-list v-else>
          <mu-list-item v-for="friend in favoriteFriends" :key="friend._id"
                        @click="viewFavoriteFriend(friend._id)">
            <mu-avatar :src="friend.avatar" slot="leftAvatar"/>
            <span>{{friend.name}}</span>
            <mu-icon value="chat_bubble" slot="right" @click.stop="chatWithFavorite(friend._id)"/>
          </mu-list-item>
        </mu-list>
      </div>
    </div>

    <!--图片预览弹窗-->
    <mu-dialog :open="previewDialog" @close="closePreview" dialogClass="preview-dialog">
      <img :src="previewImage" v-if="previewDialog" class="preview-image"/>
    </mu-dialog>

    <!--动态空间页面-->
    <my-moment v-if="momentDialog"></my-moment>

    <!--附近功能页面-->
    <my-nearby v-if="nearbyDialog"></my-nearby>

  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
// 加载需要用到的组件
import bottomTab from './components/bottomtab/bottom-tab'
import topNav from './components/topnav/top-nav'
import myDialog from './components/dialog/dialog'
import mySidebar from './components/sidebar/sidebar'
import myPersonindex from './components/personindex/personindex'
import mySearch from './components/search/search'
import myMoment from './components/moment/moment'
import myNearby from './components/discover/nearby'

export default {
  name: 'app',
  components: {
    bottomTab,
    topNav,
    myDialog,
    mySidebar,
    myPersonindex,
    mySearch,
    myMoment,
    myNearby
  },
  data() {
    return {
      previewDialog: false,
      previewImage: ''
    }
  },
  computed: {
    ...mapState(['dialog', 'personindex', 'search', 'albumDialog', 'favoritesDialog', 'momentDialog', 'nearbyDialog']),
    ...mapGetters(['favoriteFriends']),
    album() {
      return this.$store.state.album
    }
  },
  methods: {
    showSidebar(flag) {
      this.$store.commit('showSidebar', { flag })
    },
    closeAlbum() {
      this.$store.commit('showAlbum', false)
    },
    closeFavorites() {
      this.$store.commit('showFavorites', false)
    },
    previewPhoto(photo) {
      this.previewImage = photo.imageData
      this.previewDialog = true
    },
    closePreview() {
      this.previewDialog = false
      this.previewImage = ''
    },
    viewFavoriteFriend(friendId) {
      this.$store.commit('getActiveId', { activeId: friendId })
      this.$store.commit('showPersonindex')
    },
    chatWithFavorite(friendId) {
      this.$store.commit('getActiveId', { activeId: friendId })
      this.$store.commit('showDialog')
    }
  }
}
</script>

<style lang="stylus">
@import './common/stylus/mixin.styl'

#app
  .color-b
    color:color-b
  position:relative
  min-height: 100vh
  width: 100%
  background:color-g
  .my-dialog
    position: absolute
  .my-personindex
    .mu-icon.material-icons
      color: color-b
  .container-top
    position: fixed
    z-index: 101
    top: 0
    left: 0
    width: 100%
    height: 10%
    .drawer
      position: fixed
      z-index: 1
      top: 0
      left: 0
      width: 6vw
      height: 100%
  .container-bottom
    position: fixed
    z-index:1
    bottom: 0
    left: 0
    width: 100%
    height: 10%
  .container-content
    width:100%
    .patch
      position: relative
      top: 0
      left: 0
      width: 100%
      height: 10.2vh
    .t-1
      color: color-b
    .mu-tab-text.has-icon
      margin-top: -4px
    .i-1
      font-size: 2.5em
      color: #64dd17
    .i-2
      font-size: 2.5em
      color: #f44336
    .i-3
      font-size: 2.5em
      color: #00bfa5
    .ii-1
      font-size: 2.5em
      color: #ffd600
    .ii-2
      font-size: 2.5em
      color: #ec407a
    .ii-3
      font-size: 2.5em
      color: #2962ff
  .album-dialog
    position: fixed
    top: 0
    left: 0
    width: 100vw
    height: 100vh
    background: color-g
    z-index: 200
    .album-content
      padding: 20px
      padding-top: 80px
      .empty-state
        text-align: center
        padding-top: 100px
        color: #999
        p
          margin-top: 20px
      .album-grid
        display: grid
        grid-template-columns: repeat(3, 1fr)
        gap: 10px
        .photo-item
          position: relative
          aspect-ratio: 1
          overflow: hidden
          border-radius: 8px
          img
            width: 100%
            height: 100%
            object-fit: cover
            cursor: pointer
          .photo-time
            position: absolute
            bottom: 0
            left: 0
            right: 0
            padding: 4px 8px
            background: rgba(0,0,0,0.5)
            color: #fff
            font-size: 10px
            text-align: center
  .favorites-dialog
    position: fixed
    top: 0
    left: 0
    width: 100vw
    height: 100vh
    background: color-g
    z-index: 200
    .favorites-content
      padding-top: 80px
      .empty-state
        text-align: center
        padding-top: 100px
        color: #999
        p
          margin-top: 20px
        .hint
          font-size: 12px
          color: #bbb
  .preview-dialog
    background: rgba(0,0,0,0.9) !important
    .preview-image
      max-width: 90vw
      max-height: 90vh
      object-fit: contain
</style>
