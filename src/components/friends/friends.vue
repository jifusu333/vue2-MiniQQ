<template>
  <div class="friend">

    <div class="title-1">
      <mu-icon value="assignment_ind" />
      <span class="text">同步手机联系人</span>
      <mu-icon-button icon="chevron_right" />
    </div>

    <div class="tab">
      <mu-tabs>
        <mu-tab value="tab1"
                icon="person_add"
                title="新朋友"
                iconClass="i-1"
                titleClass="t-1"
                @click="activeTab = 'newFriend'"/>
        <mu-tab value="tab2"
                icon="people"
                title="群聊"
                iconClass="i-2"
                titleClass="t-1"
                @click="activeTab = 'groupChat'"/>
        <mu-tab value="tab3"
                icon="person"
                title="公众号"
                iconClass="i-3"
                titleClass="t-1"
                disabled/>
      </mu-tabs>
    </div>

    <!-- 新朋友页面 -->
    <div v-if="activeTab === 'newFriend'" class="new-friend-panel">
      <div class="add-friend-form">
        <mu-text-field v-model="newFriendQQ" hintText="输入QQ号" type="number" />
        <mu-text-field v-model="newFriendName" hintText="输入昵称（可选）" />
        <mu-button color="primary" @click="addNewFriend">添加</mu-button>
      </div>
      <div class="friend-request-list">
        <div class="request-item" v-for="friend in allFriends" :key="friend._id">
          <mu-avatar :src="friend.avatar" />
          <div class="friend-info">
            <span class="friend-name">{{friend.name}}</span>
            <span class="friend-qq">QQ号: {{friend._id}}</span>
          </div>
          <mu-button small color="primary" @click="startChat(friend._id)">聊天</mu-button>
        </div>
      </div>
    </div>

    <!-- 群聊页面 -->
    <div v-if="activeTab === 'groupChat'" class="group-chat-panel">
      <div class="create-group">
        <mu-text-field v-model="newGroupName" hintText="输入群名称" />
        <mu-button color="primary" @click="showGroupMemberDialog = true">选择成员</mu-button>
      </div>
      <div class="group-list">
        <div class="group-item" v-for="group in groupChats" :key="group._id">
          <mu-avatar :src="group.avatar" />
          <div class="group-info">
            <span class="group-name">{{group.name}}</span>
            <span class="group-members">{{getGroupMemberNames(group.members)}}</span>
          </div>
          <mu-icon-button icon="chat_bubble" @click="startGroupChat(group._id)" />
        </div>
      </div>
    </div>

    <!-- 群聊成员选择弹窗 -->
    <mu-dialog :open="showGroupMemberDialog" title="选择群聊成员" @close="showGroupMemberDialog = false">
      <mu-list>
        <mu-list-item v-for="friend in friends" :key="friend._id">
          <mu-avatar :src="friend.avatar" slot="leftAvatar"/>
          <span>{{friend.name}}</span>
          <mu-checkbox slot="right" v-model="selectedGroupMembers" :value="friend._id"/>
        </mu-list-item>
      </mu-list>
      <mu-button slot="actions" flat @click="showGroupMemberDialog = false">取消</mu-button>
      <mu-button slot="actions" flat color="primary" @click="createGroupChat">确定</mu-button>
    </mu-dialog>

    <div class="title-2">
      <span style="color: rgba(0, 0, 0, .8)">我的设备</span>
    </div>
    <div class="mac">
      <mu-list-item title="Mac"
                    :describeLine="1"
                    :disableRipple="true">
        <mu-avatar icon="folder"
                   slot="leftAvatar"
                   color="#2e2c6b"
                   backgroundColor="#eee"
                   :size="40"
                   :iconSize="20" />
        <span slot="describe">
                    <span style="color: rgba(0, 0, 0, .5)">You are my destiny</span>
        </span>
        <div class="item-right"
             slot="right">
          <span class="time">20:34</span>
        </div>
      </mu-list-item>
    </div>

    <div class="title-3">
      <mu-icon value="folder" color="#2e2c6b" style="vertical-align: middle; margin-right: 8px;"/>
      <span style="color: rgba(0, 0, 0, .8)">我的好友</span>
      <mu-icon-button icon="add" @click="showGroupManageDialog = true" style="float: right;"/>
    </div>

    <!-- 分组管理弹窗 -->
    <mu-dialog :open="showGroupManageDialog" :title="editingGroup ? '编辑分组' : '创建分组'" @close="closeGroupManageDialog">
      <div class="group-manage-form">
        <mu-text-field v-model="groupName" hintText="输入分组名称" />
        <div class="group-members-select" v-if="editingGroup">
          <span>选择成员:</span>
          <div class="member-checkboxes">
            <div v-for="friend in friends" :key="friend._id" class="member-checkbox-item">
              <mu-checkbox v-model="selectedGroupMembersForEdit" :value="friend._id"/>
              <mu-avatar :src="friend.avatar" :size="24"/>
              <span>{{friend.name}}</span>
            </div>
          </div>
        </div>
      </div>
      <mu-button v-if="editingGroup" slot="actions" flat color="error" @click="deleteGroup(editingGroup._id)">删除分组</mu-button>
      <mu-button slot="actions" flat @click="closeGroupManageDialog">取消</mu-button>
      <mu-button slot="actions" flat color="primary" @click="saveGroupManage">{{editingGroup ? '保存' : '创建'}}</mu-button>
    </mu-dialog>

    <!-- 显示好友分组 -->
    <div v-for="group in friendGroups" :key="group._id" class="friend-group">
      <mu-list-item :title="group.name + ' (' + getGroupMemberCount(group) + ')'"
                   @click="toggleGroupExpand(group._id)"
                   :disableRipple="true">
        <mu-icon slot="left" value="folder" color="#2e2c6b"/>
        <mu-icon :value="expandedGroups[group._id] ? 'expand_less' : 'expand_more'" slot="right"/>
      </mu-list-item>
      <div v-if="expandedGroups[group._id]" class="group-member-list">
        <div v-for="memberId in group.members" :key="memberId" class="item">
          <mu-list-item v-if="getFriendById(memberId)"
                        :title="getFriendById(memberId).name"
                        @click="showPersonindex(memberId)"
                        :disableRipple="true">
            <mu-avatar :src="getFriendById(memberId).avatar" slot="leftAvatar" />
            <mu-icon value="chat_bubble" slot="right" @click.stop="startChat(memberId)"/>
          </mu-list-item>
          <mu-divider inset/>
        </div>
      </div>
    </div>

    <mu-list>
      <div v-for="item of ungroupedFriends" class="item">
        <mu-list-item :title="item.name"
                      @click="showPersonindex(item._id)"
                      :disableRipple="true">
          <mu-avatar :src="item.avatar"
                     slot="leftAvatar" />
          <mu-icon value="chat_bubble"
                   slot="right" />
        </mu-list-item>
        <mu-divider inset/>
      </div>
    </mu-list>

  </div>
</template>
<script>
import { mapState, mapGetters, mapMutations } from 'vuex'
export default {
  name: 'friend',
  data() {
    return {
      activeTab: 'newFriend',
      newFriendQQ: '',
      newFriendName: '',
      newGroupName: '',
      showGroupMemberDialog: false,
      selectedGroupMembers: [],
      showGroupManageDialog: false,
      groupName: '',
      editingGroup: null,
      selectedGroupMembersForEdit: [],
      expandedGroups: {}
    }
  },
  computed: {
    ...mapState(['data']),
    ...mapGetters(['favoriteFriends', 'groupedFriends', 'ungroupedFriends']),
    friends() {
      return this.data.friends
    },
    allFriends() {
      return this.friends
    },
    groupChats() {
      return this.$store.state.groupChats
    },
    friendGroups() {
      return this.$store.state.friendGroups
    }
  },
  methods: {
    ...mapMutations(['getActiveId', 'showPersonindex']),
    showPersonindex_x(e) {
      this.getActiveId({ activeId: e })
      this.showPersonindex()
    },
    startChat(friendId) {
      this.$store.commit('getActiveId', { activeId: friendId })
      this.$store.commit('showDialog')
    },
    addNewFriend() {
      if (this.newFriendQQ) {
        const existingFriend = this.friends.find(f => f._id === parseInt(this.newFriendQQ))
        if (existingFriend) {
          alert('该好友已存在')
          return
        }
        this.$store.commit('addFriend', {
          name: this.newFriendName || `用户${this.newFriendQQ}`,
          qq: this.newFriendQQ
        })
        this.newFriendQQ = ''
        this.newFriendName = ''
        alert('添加成功')
      } else {
        alert('请输入QQ号')
      }
    },
    getGroupMemberNames(memberIds) {
      const names = memberIds.map(id => {
        const friend = this.getFriendById(id)
        return friend ? friend.name : '未知'
      })
      return names.join(', ')
    },
    getFriendById(id) {
      return this.friends.find(f => f._id === id)
    },
    createGroupChat() {
      if (this.newGroupName && this.selectedGroupMembers.length > 0) {
        this.$store.commit('createGroupChat', {
          name: this.newGroupName,
          members: this.selectedGroupMembers
        })
        this.newGroupName = ''
        this.selectedGroupMembers = []
        this.showGroupMemberDialog = false
      } else {
        alert('请输入群名称并选择至少一个成员')
      }
    },
    startGroupChat(groupId) {
      const group = this.groupChats.find(g => g._id === groupId)
      if (group && group.members.length > 0) {
        this.$store.commit('getActiveId', { activeId: group.members[0] })
        this.$store.commit('showDialog')
      }
    },
    toggleGroupExpand(groupId) {
      this.expandedGroups[groupId] = !this.expandedGroups[groupId]
    },
    getGroupMemberCount(group) {
      return group.members ? group.members.length : 0
    },
    closeGroupManageDialog() {
      this.showGroupManageDialog = false
      this.groupName = ''
      this.editingGroup = null
      this.selectedGroupMembersForEdit = []
    },
    saveGroupManage() {
      if (this.groupName) {
        if (this.editingGroup) {
          this.$store.commit('updateFriendGroup', {
            _id: this.editingGroup._id,
            name: this.groupName
          })
          this.$store.commit('updateFriendGroupMembers', {
            _id: this.editingGroup._id,
            members: this.selectedGroupMembersForEdit
          })
        } else {
          this.$store.commit('addFriendGroup', {
            name: this.groupName
          })
        }
        this.closeGroupManageDialog()
      }
    },
    deleteGroup(groupId) {
      if (confirm('确定要删除该分组吗？')) {
        this.$store.commit('removeFriendGroup', { _id: groupId })
        this.closeGroupManageDialog()
      }
    },
    editGroup(group) {
      this.editingGroup = group
      this.groupName = group.name
      this.selectedGroupMembersForEdit = group.members ? [...group.members] : []
      this.showGroupManageDialog = true
    }
  }
}
</script>
<style lang="stylus"  scoped>
@import '../../common/stylus/mixin.styl'
.friend
  .item
    background color-w
  .title-1
    position:relative
    height: 8vh
    line-height: 8vh
    text-align:center
    .mu-icon
      position: absolute;
      top:50%;
      left: 10%;
      transform:translate(-50%, -50%);
      color: color-b
    .mu-icon-button
      position: absolute;
      top:50%;
      left: 94%;
      transform:translate(-50%, -50%);
      color: color-b
    .text
      display: inline-block
      vertical-align: top
      font-size: 1.2em
  .tab
    height: 12vh
    overflow:hidden
    background: color-w
    .mu-tabs
      background:color-w
      color:color-b
  .title-2
    padding-left:4vw
    height: 6vh
    line-height: 6vh
  .mac
    position:relative
    height: 10vh
    background: color-w
  .title-3
    padding-left:4vw
    height: 4vh
    line-height: 5vh
  .new-friend-panel
    background: color-w
    padding: 10px
    .add-friend-form
      display: flex
      flex-direction: column
      gap: 10px
      padding: 10px
      border-bottom: 1px solid rgba(0,0,0,0.1)
    .friend-request-list
      .request-item
        display: flex
        align-items: center
        padding: 10px
        border-bottom: 1px solid rgba(0,0,0,0.05)
        .friend-info
          flex: 1
          margin-left: 10px
          display: flex
          flex-direction: column
          .friend-name
            font-size: 14px
            color: rgba(0,0,0,0.87)
          .friend-qq
            font-size: 12px
            color: rgba(0,0,0,0.54)
  .group-chat-panel
    background: color-w
    padding: 10px
    .create-group
      display: flex
      gap: 10px
      padding: 10px
      border-bottom: 1px solid rgba(0,0,0,0.1)
      align-items: center
    .group-list
      .group-item
        display: flex
        align-items: center
        padding: 10px
        border-bottom: 1px solid rgba(0,0,0,0.05)
        .group-info
          flex: 1
          margin-left: 10px
          display: flex
          flex-direction: column
          .group-name
            font-size: 14px
            color: rgba(0,0,0,0.87)
          .group-members
            font-size: 12px
            color: rgba(0,0,0,0.54)
  .friend-group
    background: color-w
  .group-member-list
    background: rgba(0,0,0,0.02)
  .group-manage-form
    .member-checkboxes
      max-height: 300px
      overflow-y: auto
      .member-checkbox-item
        display: flex
        align-items: center
        gap: 10px
        padding: 5px 0

</style> 
 