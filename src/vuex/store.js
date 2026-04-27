import Vue from 'vue'
import Vuex from 'vuex'
import mutations from './mutations'
import getters from './getters'
import actions from './actions'
// 注册vuex
Vue.use(Vuex)

// 从本地存储加载聊天记录
const loadMessageList = () => {
  try {
    const savedMessageList = localStorage.getItem('messageList')
    if (savedMessageList) {
      return JSON.parse(savedMessageList)
    }
  } catch (e) {
    console.error('Failed to load message list from localStorage', e)
  }
  // 默认聊天队列
  return [
    {
      _id: 1,
      list: [{ _id: 1, message: '你可以和我聊天', time: '4:28', read: true }]
    }, {
      _id: 2,
      list: [{ _id: 2, message: '我会讲笑话哦', time: '9:50', read: true }]
    }, {
      _id: 3,
      list: [{ _id: 3, message: '请问你要来点兔子吗', time: '3:12', read: true }]
    }
  ]
}

// 初始化一些常用数据，根据vue的理念，使用到的数据都必须先进行初始化设置。
let state = {
  // 对话框
  dialog: false,
  // 侧边栏
  sidebar: {
    open: false,
    docked: true
  },
  // 用户主页
  personindex: false,
  // 搜索框
  search: false,
  // 导航栏标题
  headerTitle: '消息',
  // 初始化基础数据
  data: { self: {}, friends: [] },
  // ajax请求数据是否结束
  isAjax: false,
  // 当前被选中或者在聊天中的friend的_id
  activeId: 0,
  // 聊天队列，这里为每个朋友添加了一个聊天队列，偷懒写法，如果有需要可以改成动态添加
  // _id是作为聊天队列的标记，list是聊天内容，list里的数据格式{_id:xx, message:xxx},组件内会根据_id来将对话插入
  // 到左边，还是右边，判断message是自己还是ai发出的
  messageList: loadMessageList(),
  // 消息队列副本，由于没有数据库，所以采用这样折中的方法
  messageListFB: loadMessageList()
}

// 从本地存储加载收藏列表
const loadFavorites = () => {
  try {
    const savedFavorites = localStorage.getItem('favorites')
    if (savedFavorites) {
      return JSON.parse(savedFavorites)
    }
  } catch (e) {
    console.error('Failed to load favorites from localStorage', e)
  }
  return []
}

// 从本地存储加载相册
const loadAlbum = () => {
  try {
    const savedAlbum = localStorage.getItem('album')
    if (savedAlbum) {
      return JSON.parse(savedAlbum)
    }
  } catch (e) {
    console.error('Failed to load album from localStorage', e)
  }
  return []
}

// 从本地存储加载好友分组
const loadFriendGroups = () => {
  try {
    const savedGroups = localStorage.getItem('friendGroups')
    if (savedGroups) {
      return JSON.parse(savedGroups)
    }
  } catch (e) {
    console.error('Failed to load friend groups from localStorage', e)
  }
  return []
}

// 从本地存储加载群聊列表
const loadGroupChats = () => {
  try {
    const savedGroups = localStorage.getItem('groupChats')
    if (savedGroups) {
      return JSON.parse(savedGroups)
    }
  } catch (e) {
    console.error('Failed to load group chats from localStorage', e)
  }
  return []
}

// 从本地存储加载空间动态
const loadMoments = () => {
  try {
    const savedMoments = localStorage.getItem('moments')
    if (savedMoments) {
      return JSON.parse(savedMoments)
    }
  } catch (e) {
    console.error('Failed to load moments from localStorage', e)
  }
  return [
    {
      _id: 1,
      userId: 1,
      userName: 'Pate Tran',
      userAvatar: '/static/images/avatar1.jpg',
      content: '今天天气真好！出来晒晒太阳吧 ☀️',
      images: [],
      createTime: '2026-04-26 10:30',
      likes: [0, 2],
      comments: [
        {
          _id: 1,
          userId: 2,
          userName: 'Cardenas Burnett',
          content: '确实不错！',
          createTime: '2026-04-26 11:00'
        }
      ]
    },
    {
      _id: 2,
      userId: 2,
      userName: 'Cardenas Burnett',
      userAvatar: '/static/images/avatar2.jpg',
      content: '分享一张美丽的风景照 🌄',
      images: [],
      createTime: '2026-04-25 15:20',
      likes: [1],
      comments: []
    }
  ]
}

// 从本地存储加载用户设置
const loadUserSettings = () => {
  try {
    const savedSettings = localStorage.getItem('userSettings')
    if (savedSettings) {
      return JSON.parse(savedSettings)
    }
  } catch (e) {
    console.error('Failed to load user settings from localStorage', e)
  }
  return {
    backgroundImage: '',
    motto: '生活不止眼前的苟且，还有诗和远方'
  }
}

// 重新初始化state，添加收藏列表、相册和好友分组
state = {
  // 对话框
  dialog: false,
  // 侧边栏
  sidebar: {
    open: false,
    docked: true
  },
  // 用户主页
  personindex: false,
  // 相册弹窗
  albumDialog: false,
  // 收藏弹窗
  favoritesDialog: false,
  // 空间动态弹窗
  momentDialog: false,
  // 发布空间动态弹窗
  publishMomentDialog: false,
  // 转发空间动态弹窗
  shareMomentDialog: false,
  // 个人空间设置弹窗
  spaceSettingsDialog: false,
  // 搜索框
  search: false,
  // 导航栏标题
  headerTitle: '消息',
  // 初始化基础数据
  data: { self: {}, friends: [] },
  // ajax请求数据是否结束
  isAjax: false,
  // 当前被选中或者在聊天中的friend的_id
  activeId: 0,
  // 当前被查看的空间动态
  activeMoment: null,
  // 聊天队列，这里为每个朋友添加了一个聊天队列，偷懒写法，如果有需要可以改成动态添加
  // _id是作为聊天队列的标记，list是聊天内容，list里的数据格式{_id:xx, message:xxx},组件内会根据_id来将对话插入
  // 到左边，还是右边，判断message是自己还是ai发出的
  messageList: loadMessageList(),
  // 消息队列副本，由于没有数据库，所以采用这样折中的方法
  messageListFB: loadMessageList(),
  // 收藏的好友列表
  favorites: loadFavorites(),
  // 相册列表
  album: loadAlbum(),
  // 好友分组列表
  friendGroups: loadFriendGroups(),
  // 群聊列表
  groupChats: loadGroupChats(),
  // 空间动态列表
  moments: loadMoments(),
  // 用户设置（背景图片、座右铭）
  userSettings: loadUserSettings(),
  // 附近功能弹窗
  nearbyDialog: false
}

// 导出一个新生成的Store对象
const store = new Vuex.Store({
  state,
  mutations,
  actions,
  getters
})

// 监听state变化，保存聊天记录和收藏列表到本地存储
store.subscribe((mutation, state) => {
  if (mutation.type === 'changeList' || mutation.type === 'removeMessage') {
    try {
      localStorage.setItem('messageList', JSON.stringify(state.messageList))
    } catch (e) {
      console.error('Failed to save message list to localStorage', e)
    }
  }
  if (mutation.type === 'toggleFavorite') {
    try {
      localStorage.setItem('favorites', JSON.stringify(state.favorites))
    } catch (e) {
      console.error('Failed to save favorites to localStorage', e)
    }
  }
  if (mutation.type === 'addToAlbum') {
    try {
      localStorage.setItem('album', JSON.stringify(state.album))
    } catch (e) {
      console.error('Failed to save album to localStorage', e)
    }
  }
  if (mutation.type === 'addFriendGroup' || mutation.type === 'removeFriendGroup' || mutation.type === 'updateFriendGroup' || mutation.type === 'updateFriendGroupMembers') {
    try {
      localStorage.setItem('friendGroups', JSON.stringify(state.friendGroups))
    } catch (e) {
      console.error('Failed to save friend groups to localStorage', e)
    }
  }
  if (mutation.type === 'createGroupChat' || mutation.type === 'addGroupChatMember' || mutation.type === 'removeGroupChat') {
    try {
      localStorage.setItem('groupChats', JSON.stringify(state.groupChats))
    } catch (e) {
      console.error('Failed to save group chats to localStorage', e)
    }
  }
  if (mutation.type === 'addFriend') {
    try {
      localStorage.setItem('friends', JSON.stringify(state.data.friends))
    } catch (e) {
      console.error('Failed to save friends to localStorage', e)
    }
  }
  if (mutation.type === 'addMoment' || mutation.type === 'deleteMoment' || mutation.type === 'toggleLike' || mutation.type === 'addComment' || mutation.type === 'deleteComment') {
    try {
      localStorage.setItem('moments', JSON.stringify(state.moments))
    } catch (e) {
      console.error('Failed to save moments to localStorage', e)
    }
  }
  if (mutation.type === 'updateUserSettings') {
    try {
      localStorage.setItem('userSettings', JSON.stringify(state.userSettings))
    } catch (e) {
      console.error('Failed to save user settings to localStorage', e)
    }
  }
})

export default store
