<template>
  <div class="friend">
  
    <div class="gap"></div>
  
    <div class="tab">
      <mu-tabs :value="activeTab" @change="handleTabChange">
        <mu-tab value="moment"
                icon="star"
                title="动态"
                iconClass="ii-1"
                titleClass="t-1"
                @click="openMoment"/>
        <mu-tab value="nearby"
                icon="location_on"
                title="附近"
                iconClass="ii-2"
                titleClass="t-1"
                @click="openNearby"/>
        <mu-tab value="interest"
                icon="terrain"
                title="兴趣"
                iconClass="ii-3"
                titleClass="t-1"/>
      </mu-tabs>
    </div>
  
    <div class="gap-1"></div>
    <mu-list>
      <div class="item">
      <mu-list-item title="直播">
        <mu-icon slot="left"
                 value="videocam"
                 color="#64dd17" />
        <mu-icon value="keyboard_arrow_right"
                 slot="right" />
      </mu-list-item>
      <mu-divider inset/>
      <mu-list-item title="视频">
        <mu-icon slot="left"
                 value="video_library"
                 color="#d84315" />
        <mu-icon value="keyboard_arrow_right"
                 slot="right" />
      </mu-list-item>
      <mu-divider inset/>
      <mu-list-item title="音乐">
        <mu-icon slot="left"
                 value="headset"
                 color="#1976d2" />
        <mu-icon value="keyboard_arrow_right"
                 slot="right" />
      </mu-list-item>
      </div>
    </mu-list>
  
    <mu-list>
      <div class="item">
      <mu-list-item title="阅读">
        <mu-icon slot="left"
                 value="book"
                 color="#1e88e5" />
        <mu-icon value="keyboard_arrow_right"
                 slot="right" />
      </mu-list-item>
      <mu-divider inset/>
      <mu-list-item title="资讯">
        <mu-icon slot="left"
                 value="whatshot"
                 color="#ef6c00" />
        <mu-icon value="keyboard_arrow_right"
                 slot="right" />
      </mu-list-item>
      <mu-divider inset/>
      <mu-list-item title="游戏">
        <mu-icon slot="left"
                 value="videogame_asset"
                 color="#00e5ff" />
        <mu-icon value="keyboard_arrow_right"
                 slot="right" />
      </mu-list-item>
      </div>
    </mu-list>
    <mu-list>
      <div class="item">
      <mu-list-item title="购物">
        <mu-icon slot="left"
                 value="shopping_cart"
                 color="#1e88e5" />
        <mu-icon value="keyboard_arrow_right"
                 slot="right" />
      </mu-list-item>
      </div>
    </mu-list>
  
  </div>
</template>
<script>
import { mapMutations } from 'vuex'
export default({
  name: 'discover',
  data() {
    return {
      activeTab: 'moment'
    }
  },
  methods: {
    ...mapMutations(['showMoment']),
    handleTabChange(val) {
      this.activeTab = val
    },
    openMoment() {
      this.$store.commit('showMoment', true)
      this.$store.commit('changTitle', { title: '动态' })
    },
    openNearby() {
      this.$store.commit('showNearby', true)
      this.$store.commit('changTitle', { title: '附近' })
    }
  }
})
</script>
<style lang="stylus"  scoped>
@import '../../common/stylus/mixin.styl'
.friend
  .item
    background: color-w
  .gap
    position:relative
    height: 2vh
  .gap-1
    height: 1vh
  .tab
    height: 12vh
    overflow:hidden
    background: colot-w
    .mu-tabs
      background:color-w
      color:color-b
</style>
