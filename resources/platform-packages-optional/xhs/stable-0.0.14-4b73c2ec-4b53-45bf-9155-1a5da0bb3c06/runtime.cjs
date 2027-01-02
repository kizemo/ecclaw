"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/xhs/xhs/index.ts
var xhs_exports = {};
__export(xhs_exports, {
  xhsCreatorProfilePage: () => xhsCreatorProfilePage,
  xhsCurrentNotePage: () => xhsCurrentNotePage,
  xhsPlatformPackage: () => xhsPlatformPackage,
  xhsSearchPage: () => xhsSearchPage
});
module.exports = __toCommonJS(xhs_exports);

// packages/xhs/xhs/automations/xiaohongshu-search.json
var xiaohongshu_search_default = {
  id: "xiaohongshu-search",
  platform: "xiaohongshu",
  name: "\u5C0F\u7EA2\u4E66 \xB7 \u5173\u952E\u8BCD\u641C\u7D22\u91C7\u96C6",
  description: "\u6309\u5173\u952E\u8BCD\u641C\u7D22\u5C0F\u7EA2\u4E66\u7B14\u8BB0\u548C\u535A\u4E3B\uFF0C\u53EF\u5206\u522B\u8BBE\u7F6E\u6570\u91CF\uFF0C\u7ED3\u679C\u4FDD\u5B58\u4E3A JSON \u548C CSV\u3002",
  contextSetup: {
    limitNotes: {
      type: "number",
      default: 50
    },
    limitUsers: {
      type: "number",
      default: 50
    },
    shouldQueryNotes: {
      type: "derived",
      source: "limitNotes",
      op: ">",
      value: 0
    },
    shouldQueryUsers: {
      type: "derived",
      source: "limitUsers",
      op: ">",
      value: 0
    }
  },
  variables: [
    {
      key: "keyword",
      label: "\u641C\u7D22\u5173\u952E\u8BCD",
      type: "text",
      placeholder: "\u62A4\u80A4\u54C1\u6D4B\u8BC4",
      default: ""
    },
    {
      key: "limitNotes",
      label: "\u7B14\u8BB0\u6570\u91CF\u4E0A\u9650\uFF080=\u4E0D\u91C7\u96C6\uFF0C50=\u9ED8\u8BA4\uFF09",
      type: "text",
      default: "50"
    },
    {
      key: "limitUsers",
      label: "\u535A\u4E3B\u6570\u91CF\u4E0A\u9650\uFF080=\u4E0D\u91C7\u96C6\uFF0C50=\u9ED8\u8BA4\uFF09",
      type: "text",
      default: "50"
    }
  ],
  outputSchema: {
    json: true,
    filename: {
      prefix: "xhs_search"
    },
    csv: [
      {
        type: "search_notes",
        source: "execute_xhsSearchNotes",
        columns: [
          {
            name: "keyword",
            from: "keyword"
          },
          {
            name: "note_id",
            from: "note_id"
          },
          {
            name: "note_url",
            from: "note_url"
          },
          {
            name: "title",
            from: "title"
          },
          {
            name: "content",
            from: "content"
          },
          {
            name: "type",
            from: "type"
          },
          {
            name: "cover",
            from: "cover"
          },
          {
            name: "liked_count",
            from: "liked_count"
          },
          {
            name: "collected_count",
            from: "collected_count"
          },
          {
            name: "comment_count",
            from: "comment_count"
          },
          {
            name: "shared_count",
            from: "shared_count"
          },
          {
            name: "author_id",
            from: "author_id"
          },
          {
            name: "author_name",
            from: "author_name"
          }
        ]
      },
      {
        type: "search_users",
        source: "execute_xhsSearchUsers",
        columns: [
          {
            name: "keyword",
            from: "keyword"
          },
          {
            name: "user_id",
            from: "user_id"
          },
          {
            name: "profile_url",
            from: "profile_url"
          },
          {
            name: "nickname",
            from: "nickname"
          },
          {
            name: "red_id",
            from: "red_id"
          },
          {
            name: "desc",
            from: "desc"
          },
          {
            name: "avatar",
            from: "avatar"
          },
          {
            name: "fans_count",
            from: "fans_count"
          },
          {
            name: "note_count",
            from: "note_count"
          },
          {
            name: "liked_count",
            from: "liked_count"
          }
        ]
      }
    ]
  },
  steps: [
    {
      id: "captureSearchApis",
      description: "\u51C6\u5907\u91C7\u96C6\u7B14\u8BB0\u548C\u535A\u4E3B\u641C\u7D22\u7ED3\u679C",
      action: "sessionCapture",
      timeout: 3e3,
      params: {
        sessionList: [
          {
            sessionKey: "xhsSearchNotesApi",
            when: "shouldQueryNotes",
            urlIncludes: [
              "/api/sns/web/v1/search/notes",
              "/api/sns/web/v2/search/notes"
            ],
            valueKey: [
              {
                name: "raw",
                path: "data.items[]"
              }
            ],
            countByValueKey: "data.items[].id",
            hasNextKey: "data.has_more"
          },
          {
            sessionKey: "xhsSearchUsersApi",
            when: "shouldQueryUsers",
            urlIncludes: [
              "/api/sns/web/v1/search/usersearch",
              "/api/sns/web/v2/search/usersearch"
            ],
            valueKey: [
              {
                name: "raw",
                path: "data.users[]"
              }
            ],
            countByValueKey: "data.users[].user_id",
            hasNextKey: "data.has_more"
          }
        ]
      }
    },
    {
      id: "navigateToSearch",
      description: "\u6253\u5F00\u5C0F\u7EA2\u4E66\u641C\u7D22\u9875",
      action: "navigate",
      value: "https://www.xiaohongshu.com/search_result?keyword={{keyword}}",
      timeout: 3e4
    },
    {
      id: "assertXhsLoggedIn",
      description: "\u68C0\u67E5\u5C0F\u7EA2\u4E66\u767B\u5F55\u72B6\u6001",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        failWhen: [
          {
            type: "exist",
            selector: ".login-container"
          },
          {
            type: "exist",
            selector: '[class*="login-mask"]'
          },
          {
            type: "text",
            value: "\u626B\u7801\u767B\u5F55"
          }
        ],
        errorCode: "AUTH_REQUIRED",
        errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u672A\u767B\u5F55,\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
      }
    },
    {
      id: "assertXhsNotBlocked",
      description: "\u68C0\u67E5\u662F\u5426\u9700\u8981\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        failWhen: [
          {
            type: "text",
            value: "\u5F53\u524D\u8BBF\u95EE\u73AF\u5883\u5B58\u5728\u5F02\u5E38"
          },
          {
            type: "text",
            value: "\u8BF7\u5B8C\u6210\u4E0B\u65B9\u9A8C\u8BC1"
          },
          {
            type: "exist",
            selector: ".captcha-container"
          }
        ],
        errorCode: "RISK_CAPTCHA",
        errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1,\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
      }
    },
    {
      id: "waitSearchReady",
      description: "\u7B49\u5F85\u7B14\u8BB0\u641C\u7D22\u7ED3\u679C\u52A0\u8F7D",
      action: "wait",
      duration: [
        1800,
        2800
      ]
    },
    {
      id: "scrollSearchNotes",
      description: "\u52A0\u8F7D\u66F4\u591A\u7B14\u8BB0\u641C\u7D22\u7ED3\u679C",
      action: "scrollForState",
      when: "shouldQueryNotes",
      params: {
        countExpr: "(function(){try{var S=window.__INITIAL_STATE__;if(!S)return 0;var u=function(x){var h=0;while(x&&typeof x==='object'&&'_rawValue'in x&&h<8){x=x._rawValue;h++;}return x;};var search=u(S.search)||{};var feeds=u(search.feeds);return Array.isArray(feeds)?feeds.length:0;}catch(e){return 0;}})()",
        limitTotal: "{{limitNotes}}",
        limitScroll: 35,
        scrollStep: 1100,
        stallRounds: 3
      }
    },
    {
      id: "snapshotSearchNoteState",
      description: "\u8BFB\u53D6\u5DF2\u52A0\u8F7D\u7684\u7B14\u8BB0\u641C\u7D22\u7ED3\u679C",
      action: "execute",
      when: "shouldQueryNotes",
      timeout: 15e3,
      params: {
        saveAs: "xhsSearchNoteState",
        fn: "(function(){var S=window.__INITIAL_STATE__;if(!S||typeof S!=='object')return [];var u=function(x){var h=0;while(x&&typeof x==='object'&&'_rawValue'in x&&h<8){x=x._rawValue;h++;}return x;};var arr=function(v){v=u(v);return Array.isArray(v)?v:[];};var out=[];var seen={};var add=function(v){var a=arr(v);for(var i=0;i<a.length;i++){var it=u(a[i]);if(Array.isArray(it)){for(var j=0;j<it.length;j++)add([it[j]]);continue;}if(!it||typeof it!=='object')continue;var card=u(it.noteCard||it.note_card||it.note||it);var id=(card&&(card.noteId||card.note_id))||it.id||it.noteId||it.note_id||'';if(!id||seen[id])continue;seen[id]=1;out.push(it);}};var search=u(S.search)||{};add(search.feeds);add(search.notes);add(search.items);var feed=u(S.feed)||{};add(feed.feeds);return out;})"
      }
    },
    {
      id: "buildSearchNotes",
      description: "\u6574\u7406\u7B14\u8BB0\u641C\u7D22\u7ED3\u679C",
      action: "transform",
      when: "shouldQueryNotes",
      params: {
        input: {
          sessionKey: "xhsSearchNotesApi"
        },
        saveAs: "xhsSearchNotes",
        fn: "(function(input,context){var rows=[];var seen={};var keyword=String(context.keyword||'');var u=function(x){var h=0;while(x&&typeof x==='object'&&'_rawValue'in x&&h<8){x=x._rawValue;h++;}return x;};var val=function(){for(var i=0;i<arguments.length;i++){var v=u(arguments[i]);if(v!==undefined&&v!==null&&v!=='')return v;}return '';};var str=function(v){v=u(v);return v===undefined||v===null?'':String(v);};var numstr=function(v){v=u(v);if(v===undefined||v===null||v==='')return '';return String(v);};var arr=function(v){v=u(v);return Array.isArray(v)?v:[];};var norm=function(v){v=str(v);if(v.indexOf('http://')===0)return 'https://'+v.slice(7);if(v.indexOf('//')===0)return 'https:'+v;return v;};var add=function(raw,source){raw=u(raw&&raw.raw!==undefined?raw.raw:raw);if(!raw||typeof raw!=='object')return;var card=u(val(raw.note_card,raw.noteCard,raw.note,raw));if(!card||typeof card!=='object')return;var id=str(val(card.note_id,card.noteId,raw.note_id,raw.noteId,raw.id));if(!id||seen[id])return;seen[id]=1;var inter=u(val(card.interact_info,card.interactInfo))||{};var user=u(card.user)||{};var cover=u(card.cover)||{};var title=str(val(card.display_title,card.displayTitle,card.title));var content=str(val(card.desc,card.content));var tags=arr(val(card.tag_list,card.tagList)).map(function(t){t=u(t);return str(t&&(t.name||t.tag_name||t.tagName||t));}).filter(Boolean);rows.push({keyword:keyword,source:source,note_id:id,note_url:'https://www.xiaohongshu.com/explore/'+id,title:title||content.slice(0,60),content:content,type:str(card.type),cover:norm(val(cover.url_default,cover.urlDefault,cover.url_pre,cover.urlPre,cover.url)),liked_count:numstr(val(inter.liked_count,inter.likedCount)),collected_count:numstr(val(inter.collected_count,inter.collectedCount)),comment_count:numstr(val(inter.comment_count,inter.commentCount)),shared_count:numstr(val(inter.shared_count,inter.sharedCount)),author_id:str(val(user.user_id,user.userId)),author_name:str(val(user.nickname,user.nickName)),tags:tags});};(Array.isArray(input)?input:[]).forEach(function(x){add(x,'api');});(Array.isArray(context.execute_xhsSearchNoteState)?context.execute_xhsSearchNoteState:[]).forEach(function(x){add(x,'state');});return rows.slice(0,Number(context.limitNotes)||rows.length);})"
      }
    },
    {
      id: "scrollTopBeforeUserSearch",
      description: "\u56DE\u5230\u9875\u9876\u51C6\u5907\u641C\u7D22\u535A\u4E3B",
      action: "execute",
      when: "shouldQueryUsers",
      timeout: 5e3,
      params: {
        saveAs: "xhsScrollTop",
        fn: "(function(){try{window.scrollTo(0,0);return true;}catch(e){return false;}})"
      }
    },
    {
      id: "switchToUserSearch",
      description: "\u5207\u6362\u5230\u7528\u6237\u641C\u7D22",
      action: "click",
      when: "shouldQueryUsers",
      timeout: 1e4,
      retry: 1,
      retryDelayMin: 1200,
      retryDelayMax: 1800,
      target: {
        text: "\u7528\u6237"
      }
    },
    {
      id: "waitUserSearchReady",
      description: "\u7B49\u5F85\u535A\u4E3B\u641C\u7D22\u7ED3\u679C\u52A0\u8F7D",
      action: "wait",
      when: "shouldQueryUsers",
      duration: [
        2800,
        4200
      ]
    },
    {
      id: "scrollSearchUsers",
      description: "\u52A0\u8F7D\u66F4\u591A\u535A\u4E3B\u641C\u7D22\u7ED3\u679C",
      action: "scrollForState",
      when: "shouldQueryUsers",
      params: {
        countExpr: "(function(){try{var S=window.__INITIAL_STATE__;if(!S)return 0;var u=function(x){var h=0;while(x&&typeof x==='object'&&'_rawValue'in x&&h<8){x=x._rawValue;h++;}return x;};var search=u(S.search)||{};var users=u(search.userLists);return Array.isArray(users)?users.length:0;}catch(e){return 0;}})()",
        limitTotal: "{{limitUsers}}",
        limitScroll: 30,
        scrollStep: 1e3,
        stallRounds: 3
      }
    },
    {
      id: "snapshotSearchUserState",
      description: "\u8BFB\u53D6\u5DF2\u52A0\u8F7D\u7684\u535A\u4E3B\u641C\u7D22\u7ED3\u679C",
      action: "execute",
      when: "shouldQueryUsers",
      timeout: 15e3,
      params: {
        saveAs: "xhsSearchUserState",
        fn: "(function(){var S=window.__INITIAL_STATE__;if(!S||typeof S!=='object')return [];var u=function(x){var h=0;while(x&&typeof x==='object'&&'_rawValue'in x&&h<8){x=x._rawValue;h++;}return x;};var arr=function(v){v=u(v);return Array.isArray(v)?v:[];};var out=[];var seen={};var add=function(v){var a=arr(v);for(var i=0;i<a.length;i++){var it=u(a[i]);if(!it||typeof it!=='object')continue;var user=u(it.user||it.userCard||it.user_card||it);var id=(user&&(user.userId||user.user_id||user.id))||it.id||'';var nick=(user&&(user.nickname||user.nickName||user.name))||'';var key=id||nick;if(!key||seen[key])continue;seen[key]=1;out.push(it);}};var search=u(S.search)||{};add(search.userLists);add(search.users);add(search.userList);add(search.user_list);add(search.items);return out;})"
      }
    },
    {
      id: "buildSearchUsers",
      description: "\u6574\u7406\u535A\u4E3B\u641C\u7D22\u7ED3\u679C",
      action: "transform",
      when: "shouldQueryUsers",
      params: {
        input: {
          sessionKey: "xhsSearchUsersApi"
        },
        saveAs: "xhsSearchUsers",
        fn: "(function(input,context){var rows=[];var seen={};var keyword=String(context.keyword||'');var u=function(x){var h=0;while(x&&typeof x==='object'&&'_rawValue'in x&&h<8){x=x._rawValue;h++;}return x;};var val=function(){for(var i=0;i<arguments.length;i++){var v=u(arguments[i]);if(v!==undefined&&v!==null&&v!=='')return v;}return '';};var str=function(v){v=u(v);return v===undefined||v===null?'':String(v);};var numstr=function(v){v=u(v);if(v===undefined||v===null||v==='')return '';return String(v);};var norm=function(v){v=str(v);if(v.indexOf('http://')===0)return 'https://'+v.slice(7);if(v.indexOf('//')===0)return 'https:'+v;return v;};var add=function(raw,source){raw=u(raw&&raw.raw!==undefined?raw.raw:raw);if(!raw||typeof raw!=='object')return;var user=u(val(raw.user,raw.user_card,raw.userCard,raw));if(!user||typeof user!=='object')return;var id=str(val(user.user_id,user.userId,user.id,raw.user_id,raw.userId,raw.id));var nickname=str(val(user.nickname,user.nickName,user.name,raw.nickname));var key=id||nickname;if(!key||seen[key])return;seen[key]=1;rows.push({keyword:keyword,source:source,user_id:id,profile_url:id?'https://www.xiaohongshu.com/user/profile/'+id:'',nickname:nickname,red_id:str(val(user.red_id,user.redId,user.redid)),desc:str(val(user.desc,user.description,user.introduction,user.profession,user.subTitle)),avatar:norm(val(user.avatar,user.image,user.images,user.imageb,user.icon)),fans_count:numstr(val(user.fans,user.fans_count,user.fansCount,user.follower_count,user.followerCount)),note_count:numstr(val(user.note_count,user.noteCount,user.notes_count,user.notesCount)),liked_count:numstr(val(user.liked_count,user.likedCount,user.like_count,user.likeCount,user.interaction_count,user.interactionCount))});};(Array.isArray(input)?input:[]).forEach(function(x){add(x,'api');});(Array.isArray(context.execute_xhsSearchUserState)?context.execute_xhsSearchUserState:[]).forEach(function(x){add(x,'state');});return rows.slice(0,Number(context.limitUsers)||rows.length);})"
      }
    },
    {
      id: "delay",
      description: "\u7B49\u5F85\u641C\u7D22\u91C7\u96C6\u7ED3\u675F",
      action: "wait",
      duration: [
        500,
        1e3
      ]
    }
  ]
};

// packages/xhs/xhs/automations/xiaohongshu-author-notes.json
var xiaohongshu_author_notes_default = {
  id: "xiaohongshu-author-notes",
  platform: "xiaohongshu",
  name: "\u5C0F\u7EA2\u4E66 \xB7 \u91C7\u96C6\u8FBE\u4EBA\u7B14\u8BB0",
  description: "\u91C7\u96C6\u6307\u5B9A\u5C0F\u7EA2\u4E66\u535A\u4E3B\u7684\u7B14\u8BB0\u5217\u8868\u548C\u535A\u4E3B\u8D44\u6599\uFF0C\u7ED3\u679C\u4FDD\u5B58\u4E3A JSON \u548C CSV\u3002",
  contextSetup: {
    limitNotes: {
      type: "number",
      default: 100
    }
  },
  variables: [
    {
      key: "url",
      label: "\u535A\u4E3B\u4E3B\u9875\u94FE\u63A5",
      type: "text",
      placeholder: "https://www.xiaohongshu.com/user/profile/xxxxxxxx",
      default: ""
    },
    {
      key: "limitNotes",
      label: "\u91C7\u96C6\u7B14\u8BB0\u6570\u91CF\u4E0A\u9650\uFF08\u9ED8\u8BA4 100;\u6EDA\u52A8\u52A0\u8F7D\u5230\u8BE5\u6570\u6216\u535A\u4E3B\u7B14\u8BB0\u91C7\u5B8C\u4E3A\u6B62\uFF09",
      type: "text",
      default: "100"
    }
  ],
  outputSchema: {
    json: true,
    filename: {
      prefix: "xhs_author_notes"
    },
    csv: [
      {
        type: "note",
        source: "execute_xhsNotes",
        columns: [
          {
            name: "note_id",
            from: "note_id"
          },
          {
            name: "note_url",
            from: "note_url"
          },
          {
            name: "title",
            from: "title"
          },
          {
            name: "type",
            from: "type"
          },
          {
            name: "cover",
            from: "cover"
          },
          {
            name: "liked_count",
            from: "liked_count"
          },
          {
            name: "author_name",
            from: "author_name"
          },
          {
            name: "author_id",
            from: "author_id"
          }
        ]
      },
      {
        type: "author",
        source: "execute_xhsAuthor",
        columns: [
          {
            name: "user_id",
            from: "user_id"
          },
          {
            name: "avatar",
            from: "avatar"
          },
          {
            name: "red_id",
            from: "red_id"
          },
          {
            name: "nickname",
            from: "nickname"
          },
          {
            name: "desc",
            from: "desc"
          },
          {
            name: "gender",
            from: "gender"
          },
          {
            name: "ip_location",
            from: "ip_location"
          },
          {
            name: "fans",
            from: "fans"
          },
          {
            name: "follows",
            from: "follows"
          },
          {
            name: "interaction",
            from: "interaction"
          }
        ]
      }
    ]
  },
  steps: [
    {
      id: "navigateToProfile",
      description: "\u6253\u5F00\u535A\u4E3B\u4E3B\u9875",
      action: "navigate",
      value: "{{url}}",
      timeout: 3e4
    },
    {
      id: "assertXhsLoggedIn",
      description: "\u68C0\u67E5\u5C0F\u7EA2\u4E66\u767B\u5F55\u72B6\u6001",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        failWhen: [
          {
            type: "exist",
            selector: ".login-container"
          },
          {
            type: "exist",
            selector: '[class*="login-mask"]'
          },
          {
            type: "text",
            value: "\u626B\u7801\u767B\u5F55"
          }
        ],
        errorCode: "AUTH_REQUIRED",
        errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u672A\u767B\u5F55,\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
      }
    },
    {
      id: "assertXhsNotBlocked",
      description: "\u68C0\u67E5\u9875\u9762\u662F\u5426\u9700\u8981\u5B89\u5168\u9A8C\u8BC1",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        failWhen: [
          {
            type: "text",
            value: "\u5F53\u524D\u8BBF\u95EE\u73AF\u5883\u5B58\u5728\u5F02\u5E38"
          },
          {
            type: "text",
            value: "\u8BF7\u5B8C\u6210\u4E0B\u65B9\u9A8C\u8BC1"
          },
          {
            type: "exist",
            selector: ".captcha-container"
          }
        ],
        errorCode: "RISK_CAPTCHA",
        errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1,\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
      }
    },
    {
      id: "waitFirstScreen",
      description: "\u7B49\u5F85\u535A\u4E3B\u8D44\u6599\u548C\u7B14\u8BB0\u5217\u8868\u52A0\u8F7D",
      action: "wait",
      duration: [
        1500,
        2500
      ]
    },
    {
      id: "scrollLoadNotes",
      description: "\u52A0\u8F7D\u66F4\u591A\u7B14\u8BB0",
      action: "scrollForState",
      params: {
        countExpr: "(function(){try{var S=window.__INITIAL_STATE__;if(!S)return 0;var u=function(x){var h=0;while(x&&typeof x==='object'&&'_rawValue' in x&&h<8){x=x._rawValue;h++;}return x;};var g=u(u(S.user).notes);var n=0;if(Array.isArray(g))for(var i=0;i<g.length;i++){var l=u(g[i]);if(Array.isArray(l))n+=l.length;}return n;}catch(e){return 0;}})()",
        limitTotal: "{{limitNotes}}",
        scrollStep: 1200,
        limitScroll: 80,
        stallRounds: 3
      }
    },
    {
      id: "queryXhsNotes",
      description: "\u6574\u7406\u7B14\u8BB0\u5217\u8868",
      action: "execute",
      timeout: 15e3,
      params: {
        saveAs: "xhsNotes",
        fn: "(function(){var S=window.__INITIAL_STATE__;if(!S||typeof S!=='object')return [];var unref=function(x){var h=0;while(x&&typeof x==='object'&&'_rawValue' in x&&h<8){x=x._rawValue;h++;}return x;};var str=function(v){v=unref(v);return typeof v==='string'?v:'';};var arr=function(v){v=unref(v);return Array.isArray(v)?v:[];};var norm=function(v){v=str(v);return v.indexOf('http://')===0?'https://'+v.slice(7):v;};var groups=arr((unref(S.user)||{}).notes);var out=[];var seen={};for(var g=0;g<groups.length;g++){var list=arr(groups[g]);for(var i=0;i<list.length;i++){var item=unref(list[i]);if(!item||typeof item!=='object')continue;var card=unref(item.noteCard);if(!card)continue;var nid=str(card.noteId)||str(item.id);if(!nid||seen[nid])continue;seen[nid]=1;var ic=unref(card.interactInfo)||{};var cv=unref(card.cover)||{};var usr=unref(card.user)||{};out.push({note_id:nid,note_url:'https://www.xiaohongshu.com/explore/'+nid,title:str(card.displayTitle),type:str(card.type),cover:norm(cv.urlDefault||cv.url||cv.urlPre),liked_count:str(ic.likedCount),author_name:str(usr.nickname||usr.nickName),author_id:str(usr.userId)});}}return out;})"
      }
    },
    {
      id: "queryXhsAuthor",
      description: "\u6574\u7406\u535A\u4E3B\u8D44\u6599",
      action: "execute",
      timeout: 15e3,
      params: {
        saveAs: "xhsAuthor",
        fn: "(function(){var S=window.__INITIAL_STATE__;if(!S||typeof S!=='object')return [];var unref=function(x){var h=0;while(x&&typeof x==='object'&&'_rawValue' in x&&h<6){x=x._rawValue;h++;}return x;};var str=function(v){v=unref(v);return typeof v==='string'?v:'';};var arr=function(v){v=unref(v);return Array.isArray(v)?v:[];};var norm=function(v){v=str(v);return v.indexOf('http://')===0?'https://'+v.slice(7):v;};var up=unref((unref(S.user)||{}).userPageData)||{};var basic=unref(up.basicInfo)||{};var inter=arr(up.interactions);var pick=function(t){for(var i=0;i<inter.length;i++){var it=unref(inter[i]);if(it&&it.type===t)return str(it.count);}return '';};var loc=location.pathname.split('/').filter(Boolean);var uid=(loc[0]==='user'&&loc[1]==='profile')?loc[2]:'';var nick=str(basic.nickname||basic.nickName);if(!uid&&!nick)return [];var g=unref(basic.gender);return [{user_id:uid,avatar:norm(basic.images),red_id:str(basic.redId),nickname:nick,desc:str(basic.desc),gender:(typeof g==='number'?(g===1?'\u5973':(g===2?'\u7537':'')):str(g)),ip_location:str(basic.ipLocation),fans:pick('fans'),follows:pick('follows'),interaction:pick('interaction')}];})"
      }
    },
    {
      id: "delay",
      description: "\u7B49\u5F85\u91C7\u96C6\u5B8C\u6210",
      action: "wait",
      duration: [
        500,
        1e3
      ]
    }
  ]
};

// packages/xhs/xhs/automations/index.ts
var xhsSearchAutomation = {
  script: xiaohongshu_search_default
};
var xhsAuthorNotesAutomation = {
  script: xiaohongshu_author_notes_default
};
var xhsAutomations = [xhsSearchAutomation, xhsAuthorNotesAutomation];

// packages/xhs/xhs/creator-profile/match.ts
function isXhsHost(hostname) {
  return hostname === "xiaohongshu.com" || hostname.endsWith(".xiaohongshu.com") || hostname === "rednote.com" || hostname.endsWith(".rednote.com");
}
function xhsCreatorRoute(value) {
  try {
    const url = new URL(value);
    if (!isXhsHost(url.hostname)) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length !== 3 || parts[0] !== "user" || parts[1] !== "profile") return null;
    const userId = decodeURIComponent(parts[2] ?? "").trim();
    if (!/^[0-9a-f]{24}$/iu.test(userId)) return null;
    const tab = url.searchParams.get("tab")?.trim().toLowerCase() ?? "";
    return { userId, openable: !tab || tab === "note" };
  } catch {
    return null;
  }
}
function isXhsCreatorProfileUrl(value) {
  return Boolean(xhsCreatorRoute(value));
}
function matchXhsCreatorProfile(context) {
  return isXhsCreatorProfileUrl(context.url);
}

// packages/xhs/xhs/creator-profile/model.ts
function record(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}
function nullableNumber(value) {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function hasMoreValue(value) {
  if (value === true || value === 1 || value === "1") return true;
  if (value === false || value === 0 || value === "0") return false;
  return null;
}
function httpsUrl(value) {
  const url = text(value);
  if (!/^https?:\/\//iu.test(url)) return "";
  return url.replace(/^http:/iu, "https:");
}
function uniqueTexts(values) {
  const seen = /* @__PURE__ */ new Set();
  return values.filter((value) => {
    const normalized = value.trim();
    if (!normalized || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
}
function profileInteraction(interactions, type) {
  if (!Array.isArray(interactions)) return "";
  const item = interactions.find((entry) => text(record(entry)?.type) === type);
  const raw = record(item);
  const value = raw?.count ?? raw?.value;
  return value == null ? "" : String(value).trim();
}
function profileTags(value) {
  if (!Array.isArray(value)) return [];
  return uniqueTexts(value.map((entry) => {
    if (typeof entry === "string") return entry;
    const raw = record(entry);
    return text(raw?.name) || text(raw?.label) || text(raw?.tagName) || text(raw?.tag_name);
  }));
}
function normalizeXhsCreatorProfile(value, expectedUserId = "") {
  const root = record(value);
  const data = record(root?.data) ?? root;
  const page = record(data?.userPageData) ?? record(data?.user_page_data) ?? data;
  const basic = record(page?.basicInfo) ?? record(page?.basic_info) ?? record(page?.user) ?? page;
  if (!basic) return null;
  const userId = text(page?.userId) || text(page?.user_id) || text(basic.userId) || text(basic.user_id) || expectedUserId;
  if (!userId || expectedUserId && userId !== expectedUserId) return null;
  const interactions = page?.interactions ?? data?.interactions;
  const genderValue = basic.gender;
  const gender = genderValue === 1 || genderValue === "1" ? "\u5973" : genderValue === 0 || genderValue === "0" ? "\u7537" : "";
  const redId = text(basic.redId) || text(basic.red_id);
  const nickname = text(basic.nickname) || text(basic.nickName) || text(basic.nick_name);
  const description = text(basic.desc) || text(basic.description);
  const avatarUrl = httpsUrl(basic.imageb) || httpsUrl(basic.images) || httpsUrl(basic.avatar);
  const ipLocation = text(basic.ipLocation) || text(basic.ip_location);
  const tags = profileTags(page?.tags ?? data?.tags);
  const followingCount = profileInteraction(interactions, "follows");
  const followerCount = profileInteraction(interactions, "fans");
  const engagementCount = profileInteraction(interactions, "interaction");
  if (!nickname && !redId && !avatarUrl) return null;
  return {
    userId,
    redId,
    nickname,
    description,
    avatarUrl,
    gender,
    ipLocation,
    tags,
    followingCount,
    followerCount,
    engagementCount
  };
}
function coverUrl(value) {
  const cover = record(value);
  const url = httpsUrl(cover?.urlDefault) || httpsUrl(cover?.url_default) || httpsUrl(cover?.urlPre) || httpsUrl(cover?.url_pre) || httpsUrl(cover?.url);
  return url.replace(/##c=vp(?:1|4|6)$/u, "");
}
function honeyNoteId(source, marker) {
  const value = text(source);
  const index = value.lastIndexOf(marker);
  if (index < 0) return "";
  const noteId = value.slice(index + marker.length, index + marker.length + 24);
  return /^[0-9a-f]{24}$/iu.test(noteId) ? noteId : "";
}
function decodeXhsUserPostedNoteId(value) {
  const raw = record(value);
  const cover = record(raw?.cover);
  const user = record(raw?.user);
  const urlPre = text(cover?.urlPre) || text(cover?.url_pre);
  const urlDefault = text(cover?.urlDefault) || text(cover?.url_default);
  if (urlPre.endsWith("##c=vp4")) {
    return honeyNoteId(cover?.fileId ?? cover?.file_id, "%%");
  }
  if (urlDefault.endsWith("##c=vp6")) {
    return honeyNoteId(user?.avatar, "#%");
  }
  if (urlDefault.endsWith("##c=vp1")) {
    return honeyNoteId(cover?.traceId ?? cover?.trace_id, "#");
  }
  return "";
}
function noteType(value) {
  if (value === "video") return "video";
  if (value === "normal" || value === "image" || value === "note") return "image";
  return "unsupported";
}
function xhsNoteUrl(noteId, xsecToken) {
  const url = new URL(`/explore/${encodeURIComponent(noteId)}`, "https://www.xiaohongshu.com");
  if (xsecToken) url.searchParams.set("xsec_token", xsecToken);
  url.searchParams.set("xsec_source", "pc_user");
  return url.toString();
}
function normalizeXhsCreatorNote(value) {
  const outer = record(value);
  const raw = record(outer?.noteCard) ?? record(outer?.note_card) ?? outer;
  if (!raw) return null;
  const noteId = text(outer?.id) || text(raw.noteId) || text(raw.note_id) || text(raw.id) || decodeXhsUserPostedNoteId(raw);
  const xsecToken = text(outer?.xsecToken) || text(outer?.xsec_token) || text(raw.xsecToken) || text(raw.xsec_token);
  if (!noteId || !xsecToken) return null;
  const user = record(raw.user);
  const interact = record(raw.interactInfo) ?? record(raw.interact_info);
  const type = noteType(text(raw.type));
  return {
    noteId,
    xsecToken,
    type,
    title: text(raw.displayTitle) || text(raw.display_title) || text(raw.title),
    coverUrl: coverUrl(raw.cover),
    authorName: text(user?.nickname) || text(user?.nickName) || text(user?.nick_name),
    likedCount: nullableNumber(interact?.likedCount ?? interact?.liked_count),
    noteUrl: xhsNoteUrl(noteId, xsecToken)
  };
}
function parseXhsCreatorNotesPage(value, requestCursor2 = "") {
  const root = record(value);
  const data = record(root?.data) ?? root;
  const entries = Array.isArray(data?.notes) ? data.notes : null;
  if (!data || !entries) return null;
  const items = entries.map(normalizeXhsCreatorNote).filter((item) => Boolean(item));
  if (entries.length > 0 && items.length === 0) return null;
  const nextCursorRaw = data.cursor;
  const nextCursor = nextCursorRaw == null || nextCursorRaw === "" ? null : String(nextCursorRaw).trim() || null;
  return {
    cursor: requestCursor2,
    nextCursor,
    items,
    hasMore: hasMoreValue(data.hasMore ?? data.has_more)
  };
}
function mergeXhsCreatorNotes(previous, incoming) {
  const byId = /* @__PURE__ */ new Map();
  for (const item of [...previous, ...incoming]) {
    if (!item.noteId || byId.has(item.noteId)) continue;
    byId.set(item.noteId, item);
  }
  return Array.from(byId.values());
}
function resolveXhsCreatorNotesPages(pages) {
  const byCursor = new Map(pages.map((page) => [page.cursor, page]));
  const visited = /* @__PURE__ */ new Set();
  let cursor = "";
  let items = [];
  while (!visited.has(cursor)) {
    const page = byCursor.get(cursor);
    if (!page) return { items, hasMore: items.length ? true : null };
    visited.add(cursor);
    items = mergeXhsCreatorNotes(items, page.items);
    if (page.hasMore === false) return { items, hasMore: false };
    if (page.hasMore !== true) return { items, hasMore: null };
    if (!page.nextCursor || page.nextCursor === cursor) return { items, hasMore: true };
    cursor = page.nextCursor;
  }
  return { items, hasMore: true };
}
var XHS_NOTE_DOWNLOAD_LIMITS = [10, 25, 50, 100];
function xhsDownloadLimits(hasMore, total) {
  if (hasMore !== false || total > 100 || total <= 0) {
    return XHS_NOTE_DOWNLOAD_LIMITS.map((limit) => ({ limit, label: `\u4E0B\u8F7D\u524D${limit}\u6761` }));
  }
  const limits = XHS_NOTE_DOWNLOAD_LIMITS.filter((limit) => limit < total).map((limit) => ({ limit, label: `\u4E0B\u8F7D\u524D${limit}\u6761` }));
  limits.push({ limit: total, label: `\u4E0B\u8F7D\u5168\u90E8${total}\u6761` });
  return limits;
}
function stateKey(tabId, pageInstanceId) {
  return tabId == null ? `page:${pageInstanceId ?? "unknown"}` : `tab:${tabId}:page:${pageInstanceId ?? "unknown"}`;
}
var stateByPage = /* @__PURE__ */ new Map();
var currentStateKeyByTab = /* @__PURE__ */ new Map();
function readXhsCreatorState(tabId, pageInstanceId) {
  const key = tabId != null && pageInstanceId == null ? currentStateKeyByTab.get(tabId) : stateKey(tabId, pageInstanceId);
  return key ? stateByPage.get(key) ?? null : null;
}
function writeXhsCreatorState(tabId, pageInstanceId, data, options) {
  const key = stateKey(tabId, pageInstanceId);
  if (tabId != null) {
    const previousKey = currentStateKeyByTab.get(tabId);
    if (previousKey && previousKey !== key) stateByPage.delete(previousKey);
  }
  const previous = stateByPage.get(key);
  const sameCreator = previous?.userId === data.userId;
  const next = {
    ...data,
    profile: options?.replaceProfile ? data.profile : data.profile ?? (sameCreator ? previous?.profile : void 0),
    profileAvailability: data.profileAvailability === "pending" && sameCreator && !options?.replaceProfile ? previous?.profileAvailability ?? "pending" : data.profileAvailability,
    notes: options?.replaceNotes ? data.notes : data.notes ?? (sameCreator ? previous?.notes : void 0),
    notesAvailability: data.notesAvailability === "pending" && sameCreator && !options?.replaceNotes ? previous?.notesAvailability ?? "pending" : data.notesAvailability,
    revision: (previous?.revision ?? 0) + 1
  };
  stateByPage.set(key, next);
  if (tabId != null) currentStateKeyByTab.set(tabId, key);
  return next;
}
function deleteXhsCreatorState(tabId, pageInstanceId) {
  const key = tabId != null && pageInstanceId == null ? currentStateKeyByTab.get(tabId) : stateKey(tabId, pageInstanceId);
  if (!key) return;
  stateByPage.delete(key);
  if (tabId != null && currentStateKeyByTab.get(tabId) === key) currentStateKeyByTab.delete(tabId);
}

// packages/xhs/xhs/creator-profile/probe.ts
function isXhsCreatorNotesSurface(page) {
  return page.selectedTab === "note";
}
var XHS_CREATOR_SCOPE_PROBE_BODY = String.raw`
  const clean = (value) => typeof value === 'string' ? value.trim() : '';
  const url = new URL(location.href);
  const parts = url.pathname.split('/').filter(Boolean);
  const userId = parts[0] === 'user' && parts[1] === 'profile' ? clean(parts[2]) : '';
  const visible = (element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none'
      && style.visibility !== 'hidden'
      && Number(style.opacity) > 0
      && rect.width > 0
      && rect.height > 0;
  };
  const loginRequired = Array.from(document.querySelectorAll('[role="dialog"], .login-container, .login-modal'))
    .some((element) => visible(element) && /扫码登录|手机号登录|验证码登录|登录后/.test(clean(element.innerText)));
  const explicitTab = clean(url.searchParams.get('tab')).toLowerCase();
  const selectedTab = explicitTab || 'note';
  const pageScope = {
    userId,
    loginRequired,
    pageInstanceId: [url.origin + url.pathname, String(performance.timeOrigin || '')].join('|'),
    selectedTab,
  };
`;
var XHS_CREATOR_STATE_PARSER_JS = String.raw`
  const sanitizeState = (source) => {
    let out = '';
    let quoted = false;
    let escaped = false;
    let index = 0;
    while (index < source.length) {
      const char = source[index];
      if (quoted) {
        out += char;
        if (escaped) escaped = false;
        else if (char === '\\') escaped = true;
        else if (char === '"') quoted = false;
        index += 1;
        continue;
      }
      if (char === '"') {
        quoted = true;
        out += char;
        index += 1;
        continue;
      }
      const collection = ['new Set([])', 'new Map([])'].find((token) => source.startsWith(token, index));
      if (collection && !/[A-Za-z0-9_$]/.test(source[index - 1] || '')
        && !/[A-Za-z0-9_$]/.test(source[index + collection.length] || '')) {
        out += collection.startsWith('new Set') ? '[]' : '{}';
        index += collection.length;
        continue;
      }
      const token = source.startsWith('undefined', index)
        ? 'undefined'
        : source.startsWith('NaN', index)
          ? 'NaN'
          : '';
      if (token) {
        const before = source[index - 1] || '';
        const after = source[index + token.length] || '';
        if (!/[A-Za-z0-9_$]/.test(before) && !/[A-Za-z0-9_$]/.test(after)) {
          out += 'null';
          index += token.length;
          continue;
        }
      }
      out += char;
      index += 1;
    }
    return out;
  };
`;
var XHS_CREATOR_STATE_PROBE_BODY = String.raw`
  ${XHS_CREATOR_STATE_PARSER_JS}
  let stateParseFailed = false;
  const inlineState = () => {
    const marker = 'window.__INITIAL_STATE__=';
    const script = Array.from(document.scripts).find((item) => (item.textContent || '').includes(marker));
    const source = script?.textContent || '';
    const start = source.indexOf(marker);
    if (start < 0) return undefined;
    const serialized = source.slice(start + marker.length).trim().replace(/;\s*$/u, '');
    try {
      return JSON.parse(sanitizeState(serialized));
    } catch {
      stateParseFailed = true;
      return undefined;
    }
  };
  const unref = (value) => {
    for (let depth = 0; depth < 8 && value && value.__v_isRef === true; depth += 1) {
      value = 'value' in value ? value.value : '_value' in value ? value._value : value._rawValue;
    }
    return value;
  };
  const liveUser = unref(unref(window.__INITIAL_STATE__)?.user);
  const embeddedUser = inlineState()?.user;
  const nonEmptyRecord = (value) => value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length > 0;
  const liveProfile = unref(liveUser?.userPageData);
  const rawProfile = nonEmptyRecord(liveProfile) ? liveProfile : embeddedUser?.userPageData;
  const first = (value) => { value = unref(value); return Array.isArray(value) ? unref(value[0]) : undefined; };
  const liveNotes = first(liveUser?.notes);
  const embeddedNotes = first(embeddedUser?.notes);
  const notes = Array.isArray(liveNotes) && liveNotes.length > 0 ? liveNotes : embeddedNotes;
  const query = first(liveUser?.noteQueries) || first(embeddedUser?.noteQueries);
  const stateSelectedTab = explicitTab
    || clean(unref(liveUser?.activeTab)?.query).toLowerCase()
    || clean(embeddedUser?.activeTab?.query).toLowerCase()
    || 'note';
`;
var XHS_CREATOR_SCOPE_PROBE_JS = String.raw`(() => {
  ${XHS_CREATOR_SCOPE_PROBE_BODY}
  return pageScope;
})()`;
var XHS_CREATOR_PROBE_JS = String.raw`(() => {
  ${XHS_CREATOR_SCOPE_PROBE_BODY}
  ${XHS_CREATOR_STATE_PROBE_BODY}
  const rawNotes = stateSelectedTab === 'note' && Array.isArray(notes)
    ? { notes, cursor: query?.cursor, hasMore: query?.hasMore }
    : undefined;
  // CDP cannot serialize Vue reactive proxies directly; return a plain snapshot.
  return JSON.parse(JSON.stringify({
    ...pageScope,
    selectedTab: stateSelectedTab,
    rawProfile,
    rawNotes,
    stateParseFailed,
  }));
})()`;
var XHS_CREATOR_PROFILE_FETCH_JS = String.raw`(async () => {
  ${XHS_CREATOR_STATE_PARSER_JS}
  try {
    const response = await fetch(location.href, { credentials: 'include' });
    if (!response.ok) return undefined;
    const html = await response.text();
    const documentValue = new DOMParser().parseFromString(html, 'text/html');
    const marker = 'window.__INITIAL_STATE__=';
    const script = Array.from(documentValue.scripts).find((item) => (item.textContent || '').includes(marker));
    const source = script?.textContent || '';
    const start = source.indexOf(marker);
    if (start < 0) return undefined;
    const serialized = source.slice(start + marker.length).trim().replace(/;\s*$/u, '');
    const state = JSON.parse(sanitizeState(serialized));
    return state?.user?.userPageData;
  } catch {
    return undefined;
  }
})()`;

// packages/xhs/xhs/current-note/match.ts
function isXhsHost2(hostname) {
  return hostname === "xiaohongshu.com" || hostname.endsWith(".xiaohongshu.com");
}
function xhsCurrentNoteRoute(value) {
  try {
    const url = new URL(value);
    if (!isXhsHost2(url.hostname)) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length !== 2) return null;
    const surface = parts[0] === "explore" ? "explore" : parts[0] === "red_video" ? "red-video" : null;
    if (!surface) return null;
    const noteId = decodeURIComponent(parts[1] ?? "").trim().toLowerCase();
    return /^[0-9a-f]{24}$/u.test(noteId) ? { noteId, surface, openable: true } : null;
  } catch {
    return null;
  }
}
function matchXhsCurrentNote(context) {
  return Boolean(xhsCurrentNoteRoute(context.url));
}

// packages/xhs/xhs/current-note/probe.ts
var XHS_CURRENT_NOTE_PROBE_JS = String.raw`(() => {
  const clean = (value) => typeof value === 'string' ? value.trim() : '';
  const visible = (element) => {
    if (!(element instanceof Element)) return false;
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none'
      && style.visibility !== 'hidden'
      && Number(style.opacity) > 0
      && rect.width > 0
      && rect.height > 0;
  };
  const url = new URL(location.href);
  const parts = url.pathname.split('/').filter(Boolean);
  const routeSurface = parts.length !== 2
    ? ''
    : parts[0] === 'explore'
    ? 'explore'
    : parts[0] === 'red_video'
      ? 'red-video'
      : '';
  const noteId = routeSurface && /^[0-9a-f]{24}$/i.test(clean(parts[1])) ? clean(parts[1]).toLowerCase() : '';
  const modal = Array.from(document.querySelectorAll('.note-detail-mask')).find(visible) || null;
  const detail = Array.from(document.querySelectorAll('.note-container')).find(visible) || null;
  const modalVisible = Boolean(modal);
  const surface = modalVisible
    ? routeSurface === 'red-video' ? 'red-video-modal' : routeSurface === 'explore' ? 'explore-modal' : ''
    : detail
      ? routeSurface === 'red-video' ? 'red-video-page' : routeSurface === 'explore' ? 'explore-page' : ''
      : '';
  const loginRequired = Array.from(document.querySelectorAll('[role="dialog"], .login-container, .login-modal'))
    .some((element) => {
      if (!visible(element)) return false;
      const content = clean(element.innerText);
      return /扫码登录|手机号登录|验证码登录|密码登录/.test(content)
        || (element.matches('.login-container, .login-modal') && /登录后/.test(content));
    });
  // 详情正文和评论也可能出现“笔记已删除”等字样。只有详情主体没有挂载时，
  // 页面级提示才可以把当前路由判为不可访问。
  const unavailable = !surface
    && /当前笔记暂时无法浏览|笔记不存在|笔记已删除|内容无法展示|该内容无法查看|内容审核中/
      .test(clean(document.body?.innerText));
  return {
    noteId,
    pageInstanceId: [url.origin + url.pathname, String(performance.timeOrigin || '')].join('|'),
    surface,
    modalVisible,
    loginRequired,
    unavailable,
  };
})()`;

// packages/xhs/xhs/search/match.ts
function isXhsHost3(hostname) {
  return hostname === "xiaohongshu.com" || hostname.endsWith(".xiaohongshu.com");
}
function decodeXhsSearchKeyword(value) {
  const keyword = value?.trim() ?? "";
  if (!keyword) return keyword;
  try {
    return decodeURIComponent(keyword).trim();
  } catch {
    return keyword;
  }
}
function xhsSearchRoute(value) {
  try {
    const url = new URL(value);
    if (!isXhsHost3(url.hostname)) return null;
    const pathname = url.pathname.replace(/\/+$/u, "");
    const path = pathname === "/search_result" ? "search_result" : pathname === "/search_result_ai" ? "search_result_ai" : null;
    if (!path) return null;
    const keyword = decodeXhsSearchKeyword(url.searchParams.get("keyword"));
    return keyword ? { keyword, path } : null;
  } catch {
    return null;
  }
}
function matchXhsSearch(context) {
  return Boolean(xhsSearchRoute(context.url));
}

// packages/xhs/xhs/search/model.ts
function xhsSearchStableHash(value) {
  let primary = 2166136261;
  let secondary = 2654435769;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    primary ^= code;
    primary = Math.imul(primary, 16777619);
    secondary ^= code;
    secondary = Math.imul(secondary, 2246822507);
    secondary ^= secondary >>> 13;
  }
  return `${(primary >>> 0).toString(36)}-${(secondary >>> 0).toString(36)}`;
}
function normalizeXhsSearchNoteType(value) {
  const normalized = String(value ?? "").trim().toLowerCase();
  if (["0", "all", "\u4E0D\u9650", "\u5168\u90E8"].includes(normalized)) return "all";
  if (["1", "video", "\u89C6\u9891", "\u89C6\u9891\u7B14\u8BB0"].includes(normalized)) return "video";
  if (["2", "normal", "image", "\u56FE\u6587", "\u56FE\u6587\u7B14\u8BB0"].includes(normalized)) return "image";
  return null;
}
function xhsSearchApiScopeNoteType(apiScope) {
  if (!apiScope) return null;
  try {
    const scope = JSON.parse(apiScope);
    return normalizeXhsSearchNoteType(scope.noteType);
  } catch {
    return null;
  }
}
function record2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text2(value) {
  return typeof value === "string" ? value.trim() : "";
}
function searchNoteUrl(noteId, xsecToken) {
  const url = new URL(`/explore/${encodeURIComponent(noteId)}`, "https://www.xiaohongshu.com");
  if (xsecToken) url.searchParams.set("xsec_token", xsecToken);
  url.searchParams.set("xsec_source", "pc_search");
  return url.toString();
}
function normalizeXhsSearchNote(value) {
  const outer = record2(value);
  if (!outer) return null;
  const modelType = text2(outer.modelType) || text2(outer.model_type);
  if (modelType && modelType !== "note") return null;
  const note = normalizeXhsCreatorNote(value);
  return note ? { ...note, noteUrl: searchNoteUrl(note.noteId, note.xsecToken) } : null;
}
function mergeXhsSearchNotes(previous, incoming) {
  const byId = /* @__PURE__ */ new Map();
  for (const item of [...previous, ...incoming]) {
    if (!item.noteId || byId.has(item.noteId)) continue;
    byId.set(item.noteId, item);
  }
  return Array.from(byId.values());
}
function resolveXhsSearchPages(pages) {
  const byPage = new Map(pages.map((page) => [page.page, page]));
  let pageNumber = 1;
  let items = [];
  while (true) {
    const page = byPage.get(pageNumber);
    if (!page) return { items, hasMore: items.length ? true : null };
    items = mergeXhsSearchNotes(items, page.items);
    if (page.hasMore === false) return { items, hasMore: false };
    if (page.hasMore !== true) return { items, hasMore: null };
    const throughPage = Number.isInteger(page.throughPage) && page.throughPage >= page.page ? page.throughPage : page.page;
    pageNumber = throughPage + 1;
  }
}
var xhsSearchDownloadLimits = xhsDownloadLimits;
function stateKey2(tabId, pageInstanceId) {
  return tabId == null ? `page:${pageInstanceId ?? "unknown"}` : `tab:${tabId}:page:${pageInstanceId ?? "unknown"}`;
}
var stateByPage2 = /* @__PURE__ */ new Map();
var currentStateKeyByTab2 = /* @__PURE__ */ new Map();
function readXhsSearchState(tabId, pageInstanceId) {
  const key = tabId != null && pageInstanceId == null ? currentStateKeyByTab2.get(tabId) : stateKey2(tabId, pageInstanceId);
  return key ? stateByPage2.get(key) ?? null : null;
}
function writeXhsSearchState(tabId, pageInstanceId, data) {
  const key = stateKey2(tabId, pageInstanceId);
  if (tabId != null) {
    const previousKey = currentStateKeyByTab2.get(tabId);
    if (previousKey && previousKey !== key) stateByPage2.delete(previousKey);
  }
  const previous = stateByPage2.get(key);
  const sameDataset = previous?.keyword === data.keyword && previous.apiScope === data.apiScope && previous.pageInstanceId === data.pageInstanceId;
  const next = {
    ...data,
    revision: (sameDataset ? previous?.revision ?? 0 : 0) + 1
  };
  stateByPage2.set(key, next);
  if (tabId != null) currentStateKeyByTab2.set(tabId, key);
  return next;
}
function deleteXhsSearchState(tabId, pageInstanceId) {
  const key = tabId != null && pageInstanceId == null ? currentStateKeyByTab2.get(tabId) : stateKey2(tabId, pageInstanceId);
  if (!key) return;
  stateByPage2.delete(key);
  if (tabId != null && currentStateKeyByTab2.get(tabId) === key) currentStateKeyByTab2.delete(tabId);
}

// packages/xhs/xhs/search/probe.ts
function isXhsSearchNotesSurface(page) {
  return page.selectedTab === "note";
}
var XHS_SEARCH_PROBE_BODY = String.raw`
  const clean = (value) => typeof value === 'string' ? value.trim() : '';
  const url = new URL(location.href);
  const pathname = url.pathname.replace(/\/+$/u, '');
  const path = pathname === '/search_result'
    ? 'search_result'
    : pathname === '/search_result_ai'
      ? 'search_result_ai'
      : '';
  const rawKeyword = clean(url.searchParams.get('keyword'));
  let keyword = rawKeyword;
  if (rawKeyword) {
    try { keyword = clean(decodeURIComponent(rawKeyword)); } catch { keyword = rawKeyword; }
  }
  const visible = (element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none'
      && style.visibility !== 'hidden'
      && Number(style.opacity) > 0
      && rect.width > 0
      && rect.height > 0;
  };
  const explicitlySelected = (element) => {
    if (!element || !visible(element)) return false;
    const className = clean(typeof element.className === 'string' ? element.className : '');
    if (/(?:^|\s)(?:active|selected|checked)(?:\s|$)/iu.test(className)) return true;
    if (element.matches('[aria-selected="true"],[aria-pressed="true"],[data-state="active"],[data-selected="true"]')) return true;
    const style = getComputedStyle(element);
    return Number.parseFloat(style.borderBottomWidth || '0') > 0
      && style.borderBottomStyle !== 'none'
      && style.borderBottomColor !== 'rgba(0, 0, 0, 0)';
  };
  const loginRequired = Array.from(document.querySelectorAll('[role="dialog"], .login-container, .login-modal'))
    .some((element) => visible(element) && /扫码登录|手机号登录|验证码登录|登录后/.test(clean(element.innerText)));

  let pageSearch;
  let pageSearchSource;
  try {
    const app = document.getElementById('app')?.__vue_app__;
    const piniaSearch = app?.config?.globalProperties?.$pinia?.state?.value?.search;
    const initialSearch = window.__INITIAL_STATE__?.search;
    pageSearch = piniaSearch || initialSearch;
    pageSearchSource = piniaSearch ? 'pinia' : initialSearch ? 'initial' : undefined;
  } catch {
    pageSearch = undefined;
  }

  // Only the note/user channels affect this module. DianDian AI is an
  // independent drawer and is deliberately ignored.
  const activeChannel = ['all', 'image', 'video', 'user']
    .map((id) => ({ id, element: document.getElementById(id) }))
    .find((item) => item.element && explicitlySelected(item.element));
  const storedChannel = ['all', 'image', 'video', 'user'].includes(clean(pageSearch?.currentSearchType))
    ? clean(pageSearch.currentSearchType)
    : '';
  // Mounted Pinia is the page's authoritative channel state. DOM remains the
  // fallback for SSR/transition frames where that store is not available yet.
  const selectedChannel = pageSearchSource === 'pinia'
    ? storedChannel || activeChannel?.id || ''
    : activeChannel?.id || storedChannel;
  const selectedTab = selectedChannel === 'user'
    ? 'user'
    : selectedChannel || path === 'search_result_ai'
      ? 'note'
      : 'unknown';
  const selectedNoteType = path === 'search_result'
    && ['all', 'image', 'video'].includes(selectedChannel)
      ? selectedChannel
      : null;

  const pageScope = {
    keyword,
    path,
    loginRequired,
    pageInstanceId: [url.origin + pathname, String(performance.timeOrigin || '')].join('|'),
    selectedTab,
    selectedNoteType,
  };
`;
var XHS_SEARCH_STATE_PROBE_BODY = String.raw`
  let rawSearch;
  let rawSearchSource;
  try {
    if (pageSearch && typeof pageSearch === 'object' && !Array.isArray(pageSearch)) {
      rawSearch = JSON.parse(JSON.stringify({
        state: pageSearch.state,
        searchContext: pageSearch.searchContext,
        // 热词等非笔记卡不占用最多100条笔记的容量；顺序与业务归一化仍由原链路处理。
        feeds: Array.isArray(pageSearch.feeds) ? pageSearch.feeds.filter((item) => {
          if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
          const modelType = clean(item.modelType) || clean(item.model_type);
          return !modelType || modelType === 'note';
        }).slice(0, 100) : undefined,
        hasMore: pageSearch.hasMore,
      }));
      rawSearchSource = pageSearchSource;
    }
  } catch {
    // Live-state fallback is optional. Network observation remains primary.
    rawSearch = undefined;
  }
`;
var XHS_SEARCH_SCOPE_PROBE_JS = String.raw`(() => {
  ${XHS_SEARCH_PROBE_BODY}
  return pageScope;
})()`;
var XHS_SEARCH_PROBE_JS = String.raw`(() => {
  ${XHS_SEARCH_PROBE_BODY}
  ${XHS_SEARCH_STATE_PROBE_BODY}
  return { ...pageScope, rawSearch, rawSearchSource };
})()`;

// packages/xhs/xhs/search/passive-observation.ts
var import_node_buffer = require("node:buffer");

// packages/xhs/xhs/search/diagnostics.ts
var lastDiagnosticByKey = /* @__PURE__ */ new Map();
function enabled() {
  return process.env.NODE_ENV === "development";
}
function serialize(details) {
  try {
    return JSON.stringify(details);
  } catch {
    return JSON.stringify({ serializationFailed: true });
  }
}
function logXhsSearchDiagnostic(event, details, options = {}) {
  if (!enabled()) return;
  const serialized = serialize(details);
  if (options.dedupeKey) {
    const key = `${event}:${options.dedupeKey}`;
    if (lastDiagnosticByKey.get(key) === serialized) return;
    lastDiagnosticByKey.set(key, serialized);
  }
  const message = `[xhs-search] ${event} ${serialized}`;
  if (options.level === "warn") console.warn(message);
  else console.info(message);
}
function xhsSearchRequestUrlFacts(value) {
  try {
    const url = new URL(value);
    return {
      endpoint: url.pathname,
      queryKeys: Array.from(url.searchParams.keys()).sort()
    };
  } catch {
    return { endpoint: "invalid-url", queryKeys: [] };
  }
}

// packages/xhs/xhs/search/actions.ts
var XHS_SEARCH_DOWNLOAD_NOTES_CAPABILITY = "xhs.search.downloadNotes";
var XHS_SEARCH_CANCEL_NOTES_CAPABILITY = "xhs.search.cancelNotesDownload";
var XHS_SEARCH_NOTES_RESOURCE_CACHE_KEY = "search-notes-information";
var XHS_SEARCH_DOWNLOAD_INITIAL_PROGRESS = 8;

// packages/xhs/xhs/search/viewmodel.ts
function xhsSearchCacheIdentity(data) {
  return `xhs:search-notes:${xhsSearchStableHash(JSON.stringify({
    keyword: data.keyword,
    tab: "note",
    filters: data.apiScope ?? ""
  }))}`;
}
function actionPayload(data, limit) {
  return {
    limit,
    keyword: data.keyword,
    pageInstanceId: data.pageInstanceId,
    apiScope: data.apiScope,
    filterSummary: data.filterSummary
  };
}
function searchSurfaceCopy(page) {
  return page.path === "search_result" ? {
    unsupportedTitle: "\u5F53\u524D\u5206\u7C7B\u4E0D\u652F\u6301",
    switchMessage: "\u8BF7\u5207\u6362\u5230\u201C\u5168\u90E8\u201D\u201C\u56FE\u6587\u201D\u6216\u201C\u89C6\u9891\u201D\u4E2D\u7684\u4EFB\u4E00\u5206\u7C7B\u540E\u4F7F\u7528\u3002",
    confirmingTitle: "\u6B63\u5728\u786E\u8BA4\u5206\u7C7B",
    confirmingMessage: "\u5C1A\u672A\u786E\u8BA4\u5F53\u524D\u5904\u4E8E\u201C\u5168\u90E8\u201D\u201C\u56FE\u6587\u201D\u6216\u201C\u89C6\u9891\u201D\u5206\u7C7B\u3002",
    supportedSurface: "\u201C\u5168\u90E8\u201D\u201C\u56FE\u6587\u201D\u6216\u201C\u89C6\u9891\u201D\u5206\u7C7B"
  } : {
    unsupportedTitle: "\u5F53\u524D\u9875\u7B7E\u4E0D\u652F\u6301",
    switchMessage: "\u8BF7\u5207\u6362\u5230\u201C\u7B14\u8BB0\u201D\u9875\u7B7E\u4F7F\u7528\u3002",
    confirmingTitle: "\u6B63\u5728\u786E\u8BA4\u9875\u7B7E",
    confirmingMessage: "\u5C1A\u672A\u786E\u8BA4\u5F53\u524D\u5904\u4E8E\u201C\u7B14\u8BB0\u201D\u641C\u7D22\u7ED3\u679C\u3002",
    supportedSurface: "\u201C\u7B14\u8BB0\u201D\u9875\u7B7E"
  };
}
function unavailableReason(data, page) {
  const surfaceCopy = searchSurfaceCopy(page);
  if (page.loginRequired) return { title: "\u9700\u8981\u767B\u5F55", message: "\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66\u3002", tone: "warning" };
  if (page.selectedTab === "user") {
    return { title: surfaceCopy.unsupportedTitle, message: surfaceCopy.switchMessage, tone: "warning" };
  }
  if (!isXhsSearchNotesSurface(page)) {
    return { title: surfaceCopy.confirmingTitle, message: surfaceCopy.confirmingMessage, tone: "neutral" };
  }
  if (data.availability === "read-failed") {
    return { title: "\u7B14\u8BB0\u6570\u636E\u8BFB\u53D6\u5931\u8D25", message: "\u5DF2\u7ECF\u6355\u83B7\u5230\u641C\u7D22\u54CD\u5E94\uFF0C\u4F46\u65E0\u6CD5\u8BFB\u53D6\u5176\u4E2D\u7684\u7B14\u8BB0\u6570\u636E\u3002", tone: "danger" };
  }
  if (data.items.some((item) => item.type === "unsupported")) {
    return { title: "\u5B58\u5728\u672A\u9A8C\u8BC1\u7684\u7B14\u8BB0\u7C7B\u578B", message: "\u641C\u7D22\u7ED3\u679C\u4E2D\u51FA\u73B0\u65E2\u4E0D\u662F\u89C6\u9891\u4E5F\u4E0D\u662F\u56FE\u6587\u7684\u7B14\u8BB0\uFF0C\u672C\u6B21\u6682\u4E0D\u4E0B\u8F7D\u3002", tone: "warning" };
  }
  if (data.availability === "empty") return { title: "\u6682\u65E0\u641C\u7D22\u7ED3\u679C", message: "\u63A5\u53E3\u660E\u786E\u8FD4\u56DE\u7A7A\u5217\u8868\uFF0C\u5E76\u4E14\u6CA1\u6709\u66F4\u591A\u7ED3\u679C\u3002", tone: "neutral" };
  return null;
}
function buildXhsSearchResult(input) {
  const { data, page } = input;
  const surfaceCopy = searchSurfaceCopy(page);
  const notesSurface = isXhsSearchNotesSurface(page);
  const unsupportedTab = page.selectedTab === "user";
  const reason = unavailableReason(data, page);
  const ready = !reason && notesSurface && data.availability === "ready" && Boolean(data.apiScope) && data.items.length > 0;
  const limits = ready ? xhsSearchDownloadLimits(data.hasMore, data.items.length) : [];
  const defaultLimit = limits.find((option) => option.limit >= 25)?.limit ?? limits.at(-1)?.limit ?? 25;
  const action = {
    id: "download-xhs-search-notes",
    type: "download",
    label: "\u4E0B\u8F7D",
    capability: XHS_SEARCH_DOWNLOAD_NOTES_CAPABILITY,
    tooltip: ready ? "\u4E0B\u8F7D\u7B14\u8BB0\u6587\u4EF6\u5E76\u751F\u6210 CSV" : reason?.message ?? "\u7B14\u8BB0\u6570\u636E\u5C1A\u672A\u5C31\u7EEA",
    payload: actionPayload(data, defaultLimit),
    options: ready && limits.length > 1 ? limits.map((option) => ({
      id: `download-${option.limit}`,
      label: option.label,
      payload: actionPayload(data, option.limit)
    })) : void 0,
    defaultState: ready ? "ready" : "disabled",
    metadata: {
      cacheResourceKind: "xhs.search.notes",
      cacheSourceIdentity: ready ? xhsSearchCacheIdentity(data) : `pending:${data.keyword}`,
      cacheResourceKey: XHS_SEARCH_NOTES_RESOURCE_CACHE_KEY,
      referenceOutputFromCache: true,
      cacheLabel: "\u7B14\u8BB0\u4FE1\u606F",
      readyTooltip: "\u70B9\u51FB\u4E0B\u8F7D\u7B14\u8BB0\u4FE1\u606F",
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u641C\u7D22\u7ED3\u679C\u5E76\u4E0B\u8F7D\u7B14\u8BB0",
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u7B14\u8BB0\u6587\u4EF6\u548C\u6C47\u603B\u8868\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8\u6C47\u603B\u8868",
      initialProgress: XHS_SEARCH_DOWNLOAD_INITIAL_PROGRESS,
      blockInteraction: true,
      cancelCapability: XHS_SEARCH_CANCEL_NOTES_CAPABILITY,
      cancelActionId: "cancel-xhs-search-notes-download",
      silentCancelErrorCodes: "ACTION_CANCELLED",
      silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
    }
  };
  const resource = {
    id: "xhs-search:notes",
    title: "\u7B14\u8BB0\u4FE1\u606F",
    type: "data-table",
    previewable: true,
    // 未登录时资源卡可以说明状态，但不能出现下载按钮。
    actions: page.loginRequired || !notesSurface ? [] : [action],
    metadata: {
      count: data.items.length,
      doneAction: "preview",
      ...!page.loginRequired ? { cardActionId: action.id } : {}
    }
  };
  const stableIdentity = data.apiScope ? `${data.keyword}|note|${data.apiScope}` : `${data.keyword}|note|pending`;
  const pageScope = `${data.pageInstanceId}|${data.apiScope ?? "pending"}`;
  const filterLines = data.filterSummary?.split("\u3001").map((item) => item.trim()).filter(Boolean) ?? [];
  const sections = unsupportedTab ? [] : [{ kind: "resources", id: "xhs-search-resources", title: "\u4E0B\u8F7D", resourceIds: [resource.id] }];
  if (reason) sections.push({ kind: "status", id: "xhs-search-status", ...reason });
  const confirmedShortTotal = ready && data.hasMore === false && data.items.length < 100 ? data.items.length : null;
  const viewModel = {
    schemaVersion: 1,
    contentState: !page.loginRequired && isXhsSearchNotesSurface(page) && data.availability === "pending" ? "loading" : "ready",
    site: "xhs",
    platform: "xhs",
    module: "xhs-search",
    pageType: "search",
    identity: {
      key: stableIdentity,
      stableKey: stableIdentity,
      displayKey: data.keyword,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "search",
      entityId: data.keyword
    },
    scope: {
      entityKey: stableIdentity,
      datasetKey: pageScope,
      pageKey: data.pageInstanceId,
      ...ready ? { cacheKey: xhsSearchCacheIdentity(data) } : {}
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "replace-resources",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: page.loginRequired ? { composerEnabled: false, composerDisabledReason: "\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66\u3002" } : !notesSurface ? { composerEnabled: false, composerDisabledReason: reason?.message ?? `\u5F53\u524D\u53EA\u5904\u7406${surfaceCopy.supportedSurface}\u3002` } : { composerEnabled: true },
    resources: unsupportedTab ? [] : [resource],
    card: {
      title: "\u5C0F\u7EA2\u4E66\u7B14\u8BB0\u641C\u7D22",
      info: { title: `\u5173\u952E\u8BCD\uFF1A${data.keyword}`, tags: [] },
      sections
    },
    suggestions: ready ? [{
      id: "analyze-xhs-popular-notes",
      label: "\u5206\u6790\u70ED\u95E8\u7B14\u8BB0\u7279\u70B9",
      prompt: `\u8BF7\u7ED3\u5408\u5F53\u524D\u201C${data.keyword}\u201D\u641C\u7D22\u8303\u56F4\u5185\u7684\u7B14\u8BB0\u4FE1\u606F\uFF0C\u5206\u6790\u70ED\u95E8\u7B14\u8BB0\u5728\u9009\u9898\u3001\u6807\u9898\u3001\u6B63\u6587\u3001\u5185\u5BB9\u5F62\u5F0F\u548C\u4E92\u52A8\u8868\u73B0\u4E0A\u7684\u5171\u540C\u7279\u70B9\u3002 @\u7B14\u8BB0\u4FE1\u606F`,
      requiredResources: [{ resourceId: resource.id }]
    }] : [],
    references: ready ? [{
      token: "\u7B14\u8BB0\u4FE1\u606F",
      label: "\u7B14\u8BB0\u4FE1\u606F",
      resourceId: resource.id,
      description: "\u5F15\u7528\u5F53\u524D\u5173\u952E\u8BCD\u3001\u7B14\u8BB0\u9875\u7B7E\u548C\u5DF2\u9A8C\u8BC1\u7B5B\u9009\u6761\u4EF6\u4E0B\u7684\u6700\u7EC8 CSV\uFF1B\u672A\u4E0B\u8F7D\u65F6\u6309\u9ED8\u8BA4\u6863\u4F4D\u4E0B\u8F7D"
    }] : [],
    message: [
      "**\u5C0F\u7EA2\u4E66\u7B14\u8BB0\u641C\u7D22**",
      page.loginRequired ? `\u5173\u952E\u8BCD\uFF1A${data.keyword}

\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66\u3002` : reason ? `\u5173\u952E\u8BCD\uFF1A${data.keyword}

${reason.message}` : ready ? `\u5DF2\u8BFB\u53D6\u5173\u952E\u8BCD\u300C${data.keyword}\u300D\u7684\u5F53\u524D\u7B14\u8BB0\u641C\u7D22\u7ED3\u679C\u3002` : `\u6B63\u5728\u8BFB\u53D6\u5173\u952E\u8BCD\u300C${data.keyword}\u300D\u7684\u5F53\u524D\u7B14\u8BB0\u641C\u7D22\u7ED3\u679C\uFF0C\u8BF7\u7A0D\u5019\u3002`,
      !unsupportedTab && filterLines.length ? `**\u5F53\u524D\u7B5B\u9009**

${filterLines.map((item) => `- ${item}`).join("\n")}` : "",
      confirmedShortTotal == null ? "" : `\u63A5\u53E3\u5DF2\u786E\u8BA4\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u5171\u6709 ${confirmedShortTotal} \u6761\u7B14\u8BB0\u3002`
    ].filter(Boolean).join("\n\n")
  };
  return { data, viewModel };
}

// packages/xhs/xhs/search/passive-observation.ts
var XHS_SEARCH_RESULTS_OBSERVATION = {
  id: "xhs-search-notes-results",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: ["/api/sns/web/v1/search/notes", "/api/sns/web/v2/search/notes"],
    method: "POST"
  },
  captureBody: true
};
var XHS_SEARCH_PAGE_STATE_OBSERVATION = {
  id: "xhs-search-page-state",
  mode: "poll",
  lifecycle: "sidepanel",
  intervalMs: 1e3,
  runImmediately: true
};
var xhsSearchObservations = [
  XHS_SEARCH_RESULTS_OBSERVATION,
  XHS_SEARCH_PAGE_STATE_OBSERVATION
];
function record3(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text3(value) {
  return value == null ? "" : String(value).trim();
}
function headerValue(headers, name) {
  const target = name.toLowerCase();
  return Object.entries(headers ?? {}).find(([key]) => key.toLowerCase() === target)?.[1] ?? "";
}
function parseJsonRecord(value) {
  try {
    return record3(JSON.parse(value));
  } catch {
    return null;
  }
}
function parseResponseBody(bodyText, base64Encoded) {
  const source = base64Encoded ? import_node_buffer.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
  return parseJsonRecord(source);
}
function responseSucceeded(body) {
  const result = record3(body.result);
  return body.success !== false && (body.code == null || Number(body.code) === 0) && (result?.code == null || Number(result.code) === 0);
}
function hasMoreValue2(value) {
  if (value === true || value === 1 || value === "1") return true;
  if (value === false || value === 0 || value === "0") return false;
  return null;
}
function positivePage(value) {
  const parsed = Math.floor(Number(value));
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}
function canonicalValue(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalValue).sort((left, right) => JSON.stringify(left).localeCompare(JSON.stringify(right)));
  }
  const raw = record3(value);
  if (!raw) return value == null ? null : value;
  return Object.fromEntries(Object.entries(raw).sort(([left], [right]) => left.localeCompare(right)).map(([key, item]) => [key, canonicalValue(item)]));
}
function firstValue(raw, keys) {
  for (const key of keys) {
    if (raw[key] != null) return raw[key];
  }
  return void 0;
}
var STABLE_OPTION_FIELDS = [
  ["sort"],
  ["noteType", "note_type"],
  ["filters", "filter"],
  ["publishTime", "publish_time"],
  ["searchRange", "search_range"],
  ["positionDistance", "position_distance"],
  ["keywordCategory", "keyword_category"],
  ["tagSearch", "tag_search"],
  ["category"]
];
function knownSortLabels(value) {
  return {
    general: ["\u7EFC\u5408", "\u7EFC\u5408\u6392\u5E8F"],
    time_descending: ["\u6700\u65B0", "\u6700\u65B0\u53D1\u5E03"],
    popularity_descending: ["\u6700\u591A\u70B9\u8D5E"],
    comment_descending: ["\u6700\u591A\u8BC4\u8BBA"],
    collect_descending: ["\u6700\u591A\u6536\u85CF"]
  }[value] ?? [value];
}
function knownSortLabel(value) {
  return knownSortLabels(value)[0] ?? value;
}
function knownNoteTypeLabel(value) {
  const kind = normalizeXhsSearchNoteType(value);
  return kind === "all" ? "\u4E0D\u9650" : kind === "video" ? "\u89C6\u9891" : kind === "image" ? "\u56FE\u6587" : value;
}
function filterEntrySummary(value, ignoreDefaultNoteType = false) {
  if (!Array.isArray(value)) return value == null ? [] : [text3(value)].filter(Boolean);
  return value.flatMap((entry) => {
    const raw = record3(entry);
    if (!raw) return text3(entry) ? [text3(entry)] : [];
    const rawType = text3(raw.type) || text3(raw.id) || "\u7B5B\u9009";
    const type = {
      sort_type: "\u6392\u5E8F",
      filter_note_time: "\u53D1\u5E03\u65F6\u95F4",
      filter_note_range: "\u641C\u7D22\u8303\u56F4",
      filter_note_type: "\u7B14\u8BB0\u7C7B\u578B",
      filter_note_sort: "\u6392\u5E8F",
      filter_pos_distance: "\u4F4D\u7F6E\u8DDD\u79BB",
      filter_hot: "\u5173\u952E\u8BCD\u5206\u7C7B"
    }[rawType] ?? rawType;
    const tags = Array.isArray(raw.tags) ? raw.tags.map(text3).filter(Boolean) : [text3(raw.tags)].filter(Boolean);
    if (rawType === "filter_note_type" && ignoreDefaultNoteType && tags.every((tag) => normalizeXhsSearchNoteType(tag) === "all")) return [];
    const displayedTags = rawType === "sort_type" || rawType === "filter_note_sort" ? tags.flatMap(knownSortLabels).slice(0, 1) : rawType === "filter_note_type" ? tags.map(knownNoteTypeLabel) : tags;
    return displayedTags.length ? [`${type}\uFF1A${displayedTags.join("\u3001")}`] : [];
  });
}
function filterTagsByType(value, types) {
  if (!Array.isArray(value)) return [];
  const accepted = new Set(types);
  return value.flatMap((entry) => {
    const raw = record3(entry);
    if (!raw || !accepted.has(text3(raw.type) || text3(raw.id))) return [];
    return Array.isArray(raw.tags) ? raw.tags.map(text3).filter(Boolean) : [text3(raw.tags)].filter(Boolean);
  });
}
function withoutKnownDefaultFilters(value) {
  if (!Array.isArray(value)) return value;
  const defaults = {
    sort_type: "general",
    filter_note_type: "\u4E0D\u9650",
    filter_note_time: "\u4E0D\u9650",
    filter_note_range: "\u4E0D\u9650",
    filter_pos_distance: "\u4E0D\u9650"
  };
  return value.filter((entry) => {
    const raw = record3(entry);
    if (!raw || Object.keys(raw).some((key) => key !== "type" && key !== "tags")) return true;
    const expected = defaults[text3(raw.type)];
    return !expected || !Array.isArray(raw.tags) || raw.tags.length !== 1 || raw.tags[0] !== expected;
  });
}
function effectiveSort(stableFilters) {
  return filterTagsByType(stableFilters.filters, ["sort_type", "filter_note_sort"])[0] || text3(stableFilters.sort) || "general";
}
function effectiveNoteType(stableFilters) {
  return text3(stableFilters.noteType) || "0";
}
function filterSummary(stableFilters) {
  const lines = [];
  const sort = effectiveSort(stableFilters);
  const noteType3 = effectiveNoteType(stableFilters);
  if (sort) lines.push(`\u6392\u5E8F\uFF1A${knownSortLabel(sort)}`);
  if (noteType3) lines.push(`\u7B14\u8BB0\u7C7B\u578B\uFF1A${knownNoteTypeLabel(noteType3)}`);
  const channelNoteType = normalizeXhsSearchNoteType(noteType3);
  lines.push(...filterEntrySummary(
    stableFilters.filters,
    channelNoteType === "video" || channelNoteType === "image"
  ));
  for (const [key, label] of [
    ["publishTime", "\u53D1\u5E03\u65F6\u95F4"],
    ["searchRange", "\u641C\u7D22\u8303\u56F4"],
    ["positionDistance", "\u4F4D\u7F6E\u8DDD\u79BB"],
    ["keywordCategory", "\u5173\u952E\u8BCD\u5206\u7C7B"],
    ["tagSearch", "\u5173\u952E\u8BCD\u5206\u7C7B"],
    ["category", "\u5173\u952E\u8BCD\u5206\u7C7B"]
  ]) {
    const value = stableFilters[key];
    if (value != null && text3(value)) lines.push(`${label}\uFF1A${text3(value)}`);
  }
  return Array.from(new Set(lines)).join("\u3001") || void 0;
}
function parseXhsSearchRequest(input) {
  if ((input.method ?? "POST").toUpperCase() !== "POST") return null;
  let url;
  try {
    url = new URL(input.requestUrl);
  } catch {
    return null;
  }
  if (!/^\/api\/sns\/web\/v[12]\/search\/notes\/?$/u.test(url.pathname)) return null;
  const raw = parseJsonRecord(input.postData ?? "");
  if (!raw) return null;
  const keyword = text3(raw.keyword);
  const page = positivePage(raw.page);
  if (!keyword || !page) return null;
  const stableFilters = { sort: "general", noteType: 0, filters: [] };
  for (const names of STABLE_OPTION_FIELDS) {
    const value = firstValue(raw, names);
    if (value != null) stableFilters[names[0]] = canonicalValue(value);
  }
  const nestedSort = filterTagsByType(stableFilters.filters, ["sort_type", "filter_note_sort"])[0];
  const nestedNoteType = filterTagsByType(stableFilters.filters, ["filter_note_type"])[0];
  const nestedKeywordCategory = filterTagsByType(stableFilters.filters, ["filter_hot"])[0];
  if (nestedSort) stableFilters.sort = nestedSort;
  const topLevelNoteType = normalizeXhsSearchNoteType(stableFilters.noteType);
  if (nestedNoteType && (topLevelNoteType == null || topLevelNoteType === "all")) {
    stableFilters.noteType = nestedNoteType;
  }
  if (nestedKeywordCategory) stableFilters.keywordCategory = nestedKeywordCategory;
  if (normalizeXhsSearchNoteType(stableFilters.noteType) === "all") stableFilters.noteType = 0;
  stableFilters.filters = withoutKnownDefaultFilters(stableFilters.filters);
  const requestStartedAt = headerValue(input.headers, "x-t");
  const parsedRequestStartedAt = Number(requestStartedAt);
  return {
    keyword,
    page,
    apiScope: JSON.stringify({ tab: "note", ...stableFilters }),
    requestSessionId: text3(raw.searchId) || text3(raw.search_id),
    ...Number.isFinite(parsedRequestStartedAt) && parsedRequestStartedAt > 0 ? { requestStartedAt: parsedRequestStartedAt } : {},
    filterSummary: filterSummary(stableFilters),
    stableFilters
  };
}
function parseSearchStoreRequest(value) {
  const raw = record3(value);
  const searchContext = record3(raw?.searchContext);
  if (!searchContext) return null;
  try {
    return parseXhsSearchRequest({
      requestUrl: "https://so.xiaohongshu.com/api/sns/web/v2/search/notes",
      method: "POST",
      postData: JSON.stringify(searchContext)
    });
  } catch {
    return null;
  }
}
function parseXhsSearchStoreSnapshot(value) {
  const raw = record3(value);
  const feeds = Array.isArray(raw?.feeds) ? raw.feeds : null;
  if (!raw || text3(raw.state) !== "success" || !feeds) return null;
  const request = parseSearchStoreRequest(raw);
  if (!request) return null;
  const items = feeds.map(normalizeXhsSearchNote).filter((item) => Boolean(item));
  if (items.length === 0) return null;
  return {
    request,
    items,
    hasMore: hasMoreValue2(raw.hasMore ?? raw.has_more)
  };
}
function extractXhsSearchResponse(input) {
  const request = parseXhsSearchRequest(input);
  const body = parseResponseBody(input.bodyText, input.base64Encoded);
  if (!request || !body || !responseSucceeded(body)) return null;
  const data = record3(body.data) ?? record3(record3(body.result)?.data);
  const rows = Array.isArray(data?.items) ? data.items : null;
  if (!data || !rows) return null;
  const items = rows.map(normalizeXhsSearchNote).filter((item) => Boolean(item));
  const noteRows = rows.filter((item) => {
    const raw = record3(item);
    const modelType = text3(raw?.modelType) || text3(raw?.model_type);
    return !modelType || modelType === "note";
  });
  if (noteRows.length > 0 && items.length === 0) return null;
  return {
    request,
    page: {
      page: request.page,
      items,
      hasMore: hasMoreValue2(data.hasMore ?? data.has_more)
    }
  };
}
function baseData(page) {
  return {
    keyword: page.keyword,
    pageInstanceId: page.pageInstanceId,
    availability: "pending",
    items: [],
    hasMore: null
  };
}
function availability(items, hasMore) {
  if (items.length) return "ready";
  return hasMore === false ? "empty" : "pending";
}
function resultFor(context, data, page) {
  return buildXhsSearchResult({ data, page, url: context.url, title: context.title });
}
function requestMatchesPageType(request, page) {
  return page.path !== "search_result" || page.selectedNoteType == null || normalizeXhsSearchNoteType(effectiveNoteType(request.stableFilters)) === page.selectedNoteType;
}
function dataMatchesPageType(data, page) {
  return page.path !== "search_result" || page.selectedNoteType == null || xhsSearchApiScopeNoteType(data.apiScope) === page.selectedNoteType;
}
function hydratePendingXhsSearchState(context, page) {
  const current = readXhsSearchState(context.tabId, page.pageInstanceId);
  const currentMatches = current?.keyword === page.keyword && dataMatchesPageType(current, page);
  if (currentMatches && current.availability !== "pending") return current;
  if (!isXhsSearchNotesSurface(page)) return current;
  const snapshot = parseXhsSearchStoreSnapshot(page.rawSearch);
  if (!snapshot || snapshot.request.keyword !== page.keyword || !requestMatchesPageType(snapshot.request, page)) return currentMatches ? current : null;
  const next = writeXhsSearchState(context.tabId, page.pageInstanceId, {
    keyword: page.keyword,
    pageInstanceId: page.pageInstanceId,
    apiScope: snapshot.request.apiScope,
    requestSessionId: snapshot.request.requestSessionId,
    ...snapshot.request.filterSummary ? { filterSummary: snapshot.request.filterSummary } : {},
    availability: availability(snapshot.items, snapshot.hasMore),
    items: snapshot.items,
    hasMore: snapshot.hasMore,
    pages: [{
      page: 1,
      ...snapshot.request.page > 1 ? { throughPage: snapshot.request.page } : {},
      items: snapshot.items,
      hasMore: snapshot.hasMore
    }]
  });
  logXhsSearchDiagnostic("page-state.accepted", {
    tabId: context.tabId,
    keyword: page.keyword,
    requestPage: snapshot.request.page,
    cumulativeThroughPage: snapshot.request.page,
    itemCount: snapshot.items.length,
    hasMore: snapshot.hasMore,
    apiScope: snapshot.request.apiScope,
    source: page.rawSearchSource ?? null
  }, { dedupeKey: `tab:${context.tabId ?? page.pageInstanceId}` });
  return next;
}
function syncXhsSearchDownloadState(context, page, expected) {
  const current = readXhsSearchState(context.tabId, expected.pageInstanceId);
  if (!current || current.keyword !== expected.keyword || current.apiScope !== expected.apiScope || page.keyword !== expected.keyword || page.pageInstanceId !== expected.pageInstanceId) {
    return { errorCode: "SEARCH_SCOPE_CHANGED", error: "\u5F53\u524D\u641C\u7D22\u7ED3\u679C\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
  }
  if (page.rawSearchSource !== "pinia") return null;
  const snapshot = parseXhsSearchStoreSnapshot(page.rawSearch);
  const request = snapshot?.request ?? parseSearchStoreRequest(page.rawSearch);
  if (request && (request.keyword !== expected.keyword || request.apiScope !== expected.apiScope || !requestMatchesPageType(request, page))) {
    return { errorCode: "SEARCH_FILTER_CHANGED", error: "\u5F53\u524D\u641C\u7D22\u7B5B\u9009\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
  }
  if (request && current.requestSessionId && current.requestSessionId !== request.requestSessionId) {
    return { errorCode: "SEARCH_SCOPE_CHANGED", error: "\u641C\u7D22\u7ED3\u679C\u5DF2\u91CD\u65B0\u52A0\u8F7D\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
  }
  if (!snapshot) return null;
  const throughPage = Math.max(1, ...(current.pages ?? []).map((item) => item.throughPage ?? item.page));
  if (snapshot.request.page < throughPage) return null;
  const resolved = resolveXhsSearchPages([{
    page: 1,
    throughPage: snapshot.request.page,
    items: snapshot.items,
    hasMore: snapshot.hasMore
  }]);
  if (current.items.some((item, index) => item.noteId !== resolved.items[index]?.noteId)) {
    return { errorCode: "SEARCH_SCOPE_CHANGED", error: "\u641C\u7D22\u7ED3\u679C\u987A\u5E8F\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
  }
  if (resolved.items.length === current.items.length && resolved.hasMore === current.hasMore && (!snapshot.request.requestSessionId || current.requestSessionId === snapshot.request.requestSessionId)) return null;
  if (current.hasMore === false && (resolved.hasMore !== false || resolved.items.length > current.items.length)) {
    return { errorCode: "SEARCH_SCOPE_CHANGED", error: "\u641C\u7D22\u7ED3\u679C\u8303\u56F4\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
  }
  const items = [...current.items, ...resolved.items.slice(current.items.length)];
  writeXhsSearchState(context.tabId, expected.pageInstanceId, {
    ...current,
    requestSessionId: current.requestSessionId || snapshot.request.requestSessionId,
    items,
    hasMore: resolved.hasMore,
    pages: [{ page: 1, throughPage: snapshot.request.page, items, hasMore: resolved.hasMore }]
  });
  logXhsSearchDiagnostic("download.page-state.accepted", {
    tabId: context.tabId,
    requestPage: snapshot.request.page,
    previousItemCount: current.items.length,
    itemCount: items.length,
    hasMore: resolved.hasMore
  }, { dedupeKey: `tab:${context.tabId ?? expected.pageInstanceId}` });
  return null;
}
function responseFacts(bodyText, base64Encoded) {
  const body = parseResponseBody(bodyText, base64Encoded);
  const data = body ? record3(body.data) ?? record3(record3(body.result)?.data) : null;
  const rows = Array.isArray(data?.items) ? data.items : null;
  const noteRows = rows?.filter((item) => {
    const raw = record3(item);
    const modelType = text3(raw?.modelType) || text3(raw?.model_type);
    return !modelType || modelType === "note";
  }) ?? [];
  return {
    bodyParsed: Boolean(body),
    responseSucceeded: Boolean(body && responseSucceeded(body)),
    dataFound: Boolean(data),
    itemsArray: Boolean(rows),
    rawItemCount: rows?.length ?? null,
    noteRowCount: noteRows.length,
    normalizedItemCount: noteRows.map(normalizeXhsSearchNote).filter(Boolean).length,
    hasMore: data ? hasMoreValue2(data.hasMore ?? data.has_more) : null
  };
}
function pageFacts(page) {
  return page ? {
    keyword: page.keyword,
    path: page.path,
    loginRequired: page.loginRequired,
    selectedTab: page.selectedTab,
    selectedNoteType: page.selectedNoteType ?? null,
    storeSource: page.rawSearchSource ?? null
  } : { pageProbe: null };
}
function dataFacts(data) {
  return data ? {
    availability: data.availability,
    itemCount: data.items.length,
    hasMore: data.hasMore,
    apiScope: data.apiScope ?? null,
    initialRequestStartedAt: data.initialRequestStartedAt ?? null,
    initialRequestId: data.initialRequestId ?? null,
    filterSummary: data.filterSummary ?? null,
    pageCount: data.pages?.length ?? 0
  } : { state: null };
}
async function currentPage(context) {
  return context.eval(XHS_SEARCH_PROBE_JS).catch(() => null);
}
async function currentPageScope(context) {
  return context.eval(XHS_SEARCH_SCOPE_PROBE_JS).catch(() => null);
}
async function currentPageForPoll(context) {
  const scope = await currentPageScope(context);
  if (!scope) return null;
  const current = readXhsSearchState(context.tabId, scope.pageInstanceId);
  return current?.keyword === scope.keyword && current.availability !== "pending" && dataMatchesPageType(current, scope) ? scope : currentPage(context);
}
async function currentSettledNotesPage(context) {
  let page = null;
  let previousNotesScope = "";
  for (let attempt = 0; attempt < 8; attempt += 1) {
    page = await currentPageScope(context);
    if (page?.loginRequired) return page;
    if (page?.keyword && isXhsSearchNotesSurface(page)) {
      const notesScope = `${page.keyword}|${page.pageInstanceId}|${page.selectedNoteType ?? ""}`;
      if (notesScope === previousNotesScope) return page;
      previousNotesScope = notesScope;
    } else {
      previousNotesScope = "";
    }
    if (attempt < 7) await context.sleep(200);
  }
  return page && isXhsSearchNotesSurface(page) ? { ...page, selectedTab: "unknown" } : page;
}
async function observePageState(context) {
  const page = await currentPageForPoll(context);
  if (!page?.keyword) {
    logXhsSearchDiagnostic("poll.state", {
      tabId: context.tabId,
      url: xhsSearchRequestUrlFacts(context.url),
      ...pageFacts(page),
      result: "ignored-no-keyword"
    }, { dedupeKey: `tab:${context.tabId ?? "none"}` });
    return null;
  }
  if (page.loginRequired) {
    deleteXhsSearchState(context.tabId, context.tabId == null ? page.pageInstanceId : void 0);
    const data2 = baseData(page);
    logXhsSearchDiagnostic("poll.state", {
      tabId: context.tabId,
      ...pageFacts(page),
      ...dataFacts(data2),
      result: "login-required"
    }, { dedupeKey: `tab:${context.tabId ?? page.pageInstanceId}` });
    return resultFor(context, data2, page);
  }
  const current = hydratePendingXhsSearchState(context, page);
  const sameKeyword = current?.keyword === page.keyword;
  const data = sameKeyword ? current : writeXhsSearchState(
    context.tabId,
    page.pageInstanceId,
    baseData(page)
  );
  logXhsSearchDiagnostic("poll.state", {
    tabId: context.tabId,
    ...pageFacts(page),
    ...dataFacts(data),
    sameKeyword,
    result: "published"
  }, { dedupeKey: `tab:${context.tabId ?? page.pageInstanceId}` });
  return resultFor(context, data, page);
}
function isOlderInitialRequest(current, request) {
  return request.page === 1 && current?.initialRequestStartedAt != null && request.requestStartedAt != null && request.requestStartedAt < current.initialRequestStartedAt;
}
async function observeXhsSearch(context) {
  if (context.event.mode === "poll") {
    return context.observation.id === XHS_SEARCH_PAGE_STATE_OBSERVATION.id ? observePageState(context) : null;
  }
  if (context.event.mode !== "network-response") {
    logXhsSearchDiagnostic("observation.ignored", {
      observationId: context.observation.id,
      mode: context.event.mode,
      reason: "unsupported-event-mode"
    }, { level: "warn" });
    return null;
  }
  const route = xhsSearchRoute(context.url);
  const requestUrl = xhsSearchRequestUrlFacts(context.event.request.url);
  logXhsSearchDiagnostic("network.received", {
    tabId: context.tabId,
    requestId: context.event.request.requestId,
    requestStartedAt: headerValue(context.event.request.headers, "x-t") || null,
    pageUrl: xhsSearchRequestUrlFacts(context.url),
    requestUrl,
    method: context.event.request.method,
    postDataBytes: context.event.request.postData?.length ?? 0,
    bodyBytes: context.event.bodyText?.length ?? 0,
    base64Encoded: Boolean(context.event.base64Encoded)
  });
  if (!route) {
    logXhsSearchDiagnostic("network.rejected", {
      requestUrl,
      reason: "page-route-not-matched"
    }, { level: "warn" });
    return null;
  }
  const parsed = extractXhsSearchResponse({
    requestUrl: context.event.request.url,
    method: context.event.request.method,
    postData: context.event.request.postData,
    headers: context.event.request.headers,
    bodyText: context.event.bodyText,
    base64Encoded: context.event.base64Encoded
  });
  const page = await currentSettledNotesPage(context);
  if (!page?.keyword || page.loginRequired || route.keyword !== page.keyword || !isXhsSearchNotesSurface(page)) {
    logXhsSearchDiagnostic("network.rejected", {
      requestUrl,
      reason: !page?.keyword ? "page-probe-no-keyword" : page.loginRequired ? "login-required" : route.keyword !== page.keyword ? "url-probe-keyword-mismatch" : "page-notes-tab-mismatch",
      routeKeyword: route.keyword,
      ...pageFacts(page)
    }, { level: "warn" });
    return null;
  }
  const candidateRequest = parsed?.request ?? parseXhsSearchRequest({
    requestUrl: context.event.request.url,
    method: context.event.request.method,
    postData: context.event.request.postData,
    headers: context.event.request.headers
  });
  if (candidateRequest && !requestMatchesPageType(candidateRequest, page)) {
    logXhsSearchDiagnostic("network.rejected", {
      requestUrl,
      reason: "request-page-note-type-mismatch",
      requestPage: candidateRequest.page,
      requestNoteType: normalizeXhsSearchNoteType(effectiveNoteType(candidateRequest.stableFilters)),
      selectedNoteType: page.selectedNoteType ?? null,
      apiScope: candidateRequest.apiScope,
      ...pageFacts(page)
    }, { level: "warn" });
    return null;
  }
  if (!parsed) {
    const request2 = candidateRequest;
    const body = parseResponseBody(context.event.bodyText, context.event.base64Encoded);
    const facts = responseFacts(context.event.bodyText, context.event.base64Encoded);
    if (!request2 || request2.keyword !== page.keyword || !body || !responseSucceeded(body)) {
      logXhsSearchDiagnostic("network.rejected", {
        requestUrl,
        reason: !request2 ? "request-parse-failed" : request2.keyword !== page.keyword ? "request-probe-keyword-mismatch" : !body ? "response-json-parse-failed" : "response-status-failed",
        requestKeyword: request2?.keyword ?? null,
        requestPage: request2?.page ?? null,
        ...pageFacts(page),
        ...facts
      }, { level: "warn" });
      return null;
    }
    if (request2.page !== 1) {
      logXhsSearchDiagnostic("network.rejected", {
        requestUrl,
        reason: "unreadable-noninitial-page",
        requestPage: request2.page,
        apiScope: request2.apiScope,
        ...pageFacts(page),
        ...facts
      }, { level: "warn" });
      return null;
    }
    const current2 = readXhsSearchState(context.tabId, page.pageInstanceId);
    if (isOlderInitialRequest(current2, request2)) {
      logXhsSearchDiagnostic("network.rejected", {
        requestUrl,
        reason: "older-initial-request",
        requestPage: request2.page,
        requestStartedAt: request2.requestStartedAt,
        currentStartedAt: current2?.initialRequestStartedAt,
        requestApiScope: request2.apiScope,
        currentApiScope: current2?.apiScope ?? null
      }, { level: "warn" });
      return null;
    }
    logXhsSearchDiagnostic("network.read-failed", {
      requestUrl,
      reason: "response-shape-or-note-normalization-failed",
      requestPage: request2.page,
      apiScope: request2.apiScope,
      ...pageFacts(page),
      ...facts
    }, { level: "warn" });
    const failed = writeXhsSearchState(context.tabId, page.pageInstanceId, {
      ...baseData(page),
      apiScope: request2.apiScope,
      ...request2.requestStartedAt != null ? { initialRequestStartedAt: request2.requestStartedAt } : {},
      initialRequestId: context.event.request.requestId,
      ...request2.filterSummary ? { filterSummary: request2.filterSummary } : {},
      availability: "read-failed"
    });
    return resultFor(context, failed, page);
  }
  const { request, page: responsePage } = parsed;
  if (request.keyword !== route.keyword) {
    logXhsSearchDiagnostic("network.rejected", {
      requestUrl,
      reason: "request-url-keyword-mismatch",
      routeKeyword: route.keyword,
      requestKeyword: request.keyword,
      requestPage: request.page,
      apiScope: request.apiScope,
      ...pageFacts(page),
      ...responseFacts(context.event.bodyText, context.event.base64Encoded)
    }, { level: "warn" });
    return null;
  }
  const current = readXhsSearchState(context.tabId, page.pageInstanceId);
  const reset = responsePage.page === 1;
  if (reset && isOlderInitialRequest(current, request)) {
    logXhsSearchDiagnostic("network.rejected", {
      requestUrl,
      reason: "older-initial-request",
      requestPage: request.page,
      requestStartedAt: request.requestStartedAt,
      currentStartedAt: current?.initialRequestStartedAt,
      requestApiScope: request.apiScope,
      currentApiScope: current?.apiScope ?? null
    }, { level: "warn" });
    return null;
  }
  if (!reset) {
    if (!current || current.keyword !== route.keyword || current.apiScope !== request.apiScope) {
      logXhsSearchDiagnostic("network.rejected", {
        requestUrl,
        reason: !current ? "pagination-state-missing" : "pagination-dataset-mismatch",
        requestPage: request.page,
        requestApiScope: request.apiScope,
        currentApiScope: current?.apiScope ?? null,
        currentKeyword: current?.keyword ?? null
      }, { level: "warn" });
      return null;
    }
    if (current.requestSessionId && request.requestSessionId && current.requestSessionId !== request.requestSessionId) {
      logXhsSearchDiagnostic("network.rejected", {
        requestUrl,
        reason: "pagination-session-mismatch",
        requestPage: request.page
      }, { level: "warn" });
      return null;
    }
    const pages2 = current.pages ?? [];
    const previousPage = responsePage.page - 1;
    const previous = pages2.find((item) => item.page <= previousPage && (item.throughPage ?? item.page) >= previousPage);
    if (!previous || previous.hasMore !== true) {
      logXhsSearchDiagnostic("network.rejected", {
        requestUrl,
        reason: !previous ? "pagination-gap" : "pagination-after-end-or-unknown",
        requestPage: request.page,
        previousPage: previous?.page ?? null,
        previousThroughPage: previous?.throughPage ?? previous?.page ?? null,
        previousHasMore: previous?.hasMore ?? null,
        capturedPages: pages2.map((item) => item.throughPage && item.throughPage !== item.page ? `${item.page}-${item.throughPage}` : item.page)
      }, { level: "warn" });
      return null;
    }
  }
  const pages = reset ? [responsePage] : [...(current?.pages ?? []).filter((item) => item.page !== responsePage.page), responsePage].sort((left, right) => left.page - right.page);
  const resolved = resolveXhsSearchPages(pages);
  const initialRequestStartedAt = reset ? request.requestStartedAt : current?.initialRequestStartedAt;
  const initialRequestId = reset ? context.event.request.requestId : current?.initialRequestId;
  const next = writeXhsSearchState(context.tabId, page.pageInstanceId, {
    keyword: route.keyword,
    pageInstanceId: page.pageInstanceId,
    apiScope: request.apiScope,
    requestSessionId: request.requestSessionId,
    ...initialRequestStartedAt != null ? { initialRequestStartedAt } : {},
    ...initialRequestId ? { initialRequestId } : {},
    ...request.filterSummary ? { filterSummary: request.filterSummary } : {},
    availability: availability(resolved.items, resolved.hasMore),
    items: resolved.items,
    hasMore: resolved.hasMore,
    pages
  });
  logXhsSearchDiagnostic("network.accepted", {
    requestUrl,
    requestPage: request.page,
    apiScope: request.apiScope,
    responseItemCount: responsePage.items.length,
    responseHasMore: responsePage.hasMore,
    capturedPages: pages.map((item) => item.throughPage && item.throughPage !== item.page ? `${item.page}-${item.throughPage}` : item.page),
    ...dataFacts(next)
  });
  return resultFor(context, next, page);
}

// packages/xhs/xhs/search/filter-input.ts
var XHS_SEARCH_FILTER_OPTIONS = {
  sort: { \u7EFC\u5408: "general", \u6700\u65B0: "time_descending", \u6700\u591A\u70B9\u8D5E: "popularity_descending", \u6700\u591A\u8BC4\u8BBA: "comment_descending", \u6700\u591A\u6536\u85CF: "collect_descending" },
  noteType: { \u4E0D\u9650: "\u4E0D\u9650", \u89C6\u9891: "\u89C6\u9891\u7B14\u8BB0", \u56FE\u6587: "\u666E\u901A\u7B14\u8BB0" },
  publishTime: { \u4E0D\u9650: "\u4E0D\u9650", \u4E00\u5929\u5185: "\u4E00\u5929\u5185", \u4E00\u5468\u5185: "\u4E00\u5468\u5185", \u534A\u5E74\u5185: "\u534A\u5E74\u5185" },
  searchRange: { \u4E0D\u9650: "\u4E0D\u9650", \u5DF2\u770B\u8FC7: "\u5DF2\u770B\u8FC7", \u672A\u770B\u8FC7: "\u672A\u770B\u8FC7", \u5DF2\u5173\u6CE8: "\u5DF2\u5173\u6CE8" },
  positionDistance: { \u4E0D\u9650: "\u4E0D\u9650" }
};
var XHS_SEARCH_FILTER_GROUPS = [
  { key: "sort", type: "sort_type", label: "\u6392\u5E8F\u4F9D\u636E" },
  { key: "noteType", type: "filter_note_type", label: "\u7B14\u8BB0\u7C7B\u578B" },
  { key: "publishTime", type: "filter_note_time", label: "\u53D1\u5E03\u65F6\u95F4" },
  { key: "searchRange", type: "filter_note_range", label: "\u641C\u7D22\u8303\u56F4" },
  { key: "positionDistance", type: "filter_pos_distance", label: "\u4F4D\u7F6E\u8DDD\u79BB" }
];
var XhsSearchFilterInputError = class extends Error {
  errorCode = "BAD_PAYLOAD";
};
function parseXhsSearchFilters(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).some((key) => !Object.hasOwn(XHS_SEARCH_FILTER_OPTIONS, key))) {
    throw new XhsSearchFilterInputError("\u641C\u7D22\u7B5B\u9009\u6761\u4EF6\u4E0D\u53D7\u652F\u6301\uFF0C\u8BF7\u6309\u8BF4\u660E\u9009\u62E9\u3002");
  }
  const raw = value;
  const result = {
    sort: "\u7EFC\u5408",
    noteType: "\u4E0D\u9650",
    publishTime: "\u4E0D\u9650",
    searchRange: "\u4E0D\u9650",
    positionDistance: "\u4E0D\u9650"
  };
  for (const { key, label } of XHS_SEARCH_FILTER_GROUPS) {
    if (raw[key] === void 0) continue;
    if (typeof raw[key] !== "string" || !Object.hasOwn(XHS_SEARCH_FILTER_OPTIONS[key], raw[key])) {
      throw new XhsSearchFilterInputError(key === "positionDistance" ? "\u4F4D\u7F6E\u8DDD\u79BB\u76EE\u524D\u53EA\u652F\u6301\u201C\u4E0D\u9650\u201D\uFF0C\u6682\u4E0D\u652F\u6301\u201C\u540C\u57CE\u201D\u6216\u201C\u9644\u8FD1\u201D\u3002" : `${label}\u4E0D\u53D7\u652F\u6301\uFF0C\u8BF7\u6309\u8BF4\u660E\u9009\u62E9\u3002`);
    }
    Object.assign(result, { [key]: raw[key] });
  }
  return result;
}
function planXhsSearchFilters(keyword, filters) {
  return parseXhsSearchRequest({
    requestUrl: "https://so.xiaohongshu.com/api/sns/web/v2/search/notes",
    postData: JSON.stringify({
      keyword,
      page: 1,
      sort: "general",
      note_type: 0,
      filters: XHS_SEARCH_FILTER_GROUPS.map(({ key, type }) => ({
        type,
        tags: [XHS_SEARCH_FILTER_OPTIONS[key][filters[key]]]
      }))
    })
  });
}

// packages/xhs/xhs/resource-automation.ts
var XhsResourcePreparationError = class extends Error {
  constructor(message, errorCode) {
    super(message);
    this.errorCode = errorCode;
  }
};
function fail(message, errorCode) {
  throw new XhsResourcePreparationError(message, errorCode);
}
function record4(value) {
  return value != null && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function inputLimit(input, list, search = false) {
  if (input === void 0) return void 0;
  const value = record4(input);
  if (!value || Object.keys(value).some((key) => !list || key !== "limit" && (!search || key !== "filters"))) {
    return fail("\u5F53\u524D\u8D44\u6E90\u7684\u53D6\u6570\u6761\u4EF6\u4E0D\u53D7\u652F\u6301\uFF0C\u8BF7\u6309\u8D44\u6E90\u8BF4\u660E\u9009\u62E9\u3002", "BAD_PAYLOAD");
  }
  if (value.limit === void 0) return void 0;
  if (typeof value.limit !== "number" || !XHS_NOTE_DOWNLOAD_LIMITS.includes(value.limit)) {
    return fail("\u7B14\u8BB0\u6570\u91CF\u8BF7\u9009\u62E9 10\u300125\u300150 \u6216 100 \u6761\u3002", "BAD_PAYLOAD");
  }
  return value.limit;
}
function probeFor(module2) {
  if (module2.id === "builtin:xhs-current-note") return XHS_CURRENT_NOTE_PROBE_JS;
  if (module2.id === "builtin:xhs-creator-profile") return XHS_CREATOR_SCOPE_PROBE_JS;
  return XHS_SEARCH_SCOPE_PROBE_JS;
}
async function readScope(context, module2) {
  const scope = await context.eval(`(async () => {
    const scope = await ${probeFor(module2)};
    return { ...scope, url: location.href };
  })()`);
  if (!scope?.url || !scope.pageInstanceId || !module2.match({ ...context, url: scope.url })) {
    return fail("\u5F53\u524D\u9875\u9762\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u786E\u8BA4\u5C0F\u7EA2\u4E66\u9875\u9762\u540E\u91CD\u65B0\u64CD\u4F5C\u3002", "PAGE_SCOPE_CHANGED");
  }
  if (scope.loginRequired) return fail("\u8BF7\u5148\u5728\u8FBE\u6BD4\u6D4F\u89C8\u5668\u4E2D\u767B\u5F55\u5C0F\u7EA2\u4E66\u3002", "LOGIN_REQUIRED");
  if (scope.unavailable) return fail("\u5F53\u524D\u7B14\u8BB0\u65E0\u6CD5\u8BBF\u95EE\uFF0C\u8BF7\u786E\u8BA4\u7B14\u8BB0\u4ECD\u53EF\u6B63\u5E38\u6253\u5F00\u3002", "RESOURCE_UNAVAILABLE");
  if (module2.id === "builtin:xhs-current-note") {
    const expected = xhsCurrentNoteRoute(context.url);
    if (!expected || scope.noteId !== expected.noteId) return fail("\u5F53\u524D\u7B14\u8BB0\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\u3002", "PAGE_SCOPE_CHANGED");
  } else if (module2.id === "builtin:xhs-creator-profile") {
    const expected = xhsCreatorRoute(context.url);
    if (!expected?.openable || scope.userId !== expected.userId) return fail("\u5F53\u524D\u535A\u4E3B\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\u3002", "PAGE_SCOPE_CHANGED");
    if (scope.selectedTab !== "note") return fail("\u8BF7\u5728\u535A\u4E3B\u4E3B\u9875\u7684\u201C\u7B14\u8BB0\u201D\u9875\u7B7E\u53D6\u6570\u3002", "RESOURCE_UNAVAILABLE");
  } else {
    const expected = xhsSearchRoute(context.url);
    const actual = xhsSearchRoute(scope.url);
    if (!expected || actual?.path !== expected.path || scope.keyword !== expected.keyword) {
      return fail("\u5F53\u524D\u641C\u7D22\u8303\u56F4\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\u3002", "PAGE_SCOPE_CHANGED");
    }
    if (scope.selectedTab !== "note") return fail("\u8BF7\u5207\u6362\u5230\u7B14\u8BB0\u641C\u7D22\u7ED3\u679C\u540E\u53D6\u6570\u3002", "RESOURCE_UNAVAILABLE");
  }
  return scope;
}
function scopeKey(scope) {
  return JSON.stringify([scope.pageInstanceId, scope.noteId, scope.userId, scope.keyword, scope.selectedTab, scope.selectedNoteType]);
}
function actionPayload2(action, limit) {
  const payload = record4(action.payload);
  if (!payload) return fail("\u5F53\u524D\u8D44\u6E90\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u3002", "RESOURCE_UNAVAILABLE");
  if (limit === void 0) return payload;
  const options = [payload, ...(action.options ?? []).map((option) => record4(option.payload))].filter((item) => typeof item?.limit === "number");
  const selected = options.find((item) => item.limit === limit) ?? options.find((item) => item.limit === Math.min(limit, Math.max(...options.map((item2) => Number(item2.limit)))));
  return selected ?? fail("\u5F53\u524D\u9875\u9762\u4E0D\u652F\u6301\u6240\u9009\u7B14\u8BB0\u6570\u91CF\u3002", "BAD_PAYLOAD");
}
function cacheFor(viewModel, action) {
  const metadata = action.metadata ?? {};
  const targetKey = viewModel.scope?.cacheKey || viewModel.identity.key;
  const resourceKind = metadata.cacheResourceKind;
  const sourceIdentity = metadata.cacheSourceIdentity;
  const key = metadata.cacheResourceKey;
  if (!targetKey || typeof resourceKind !== "string" || !resourceKind || typeof sourceIdentity !== "string" || !sourceIdentity || typeof key !== "string" || !key) {
    return fail("\u5F53\u524D\u8D44\u6E90\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u3002", "RESOURCE_UNAVAILABLE");
  }
  const now = /* @__PURE__ */ new Date();
  const bucketDate = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  return { resourceCacheByMediaId: { [key]: {
    targetKey,
    bucketDate,
    resourceKind,
    sourceIdentity,
    ...metadata.cacheDateBucket === false ? { cacheDateBucket: false } : {}
  } } };
}
function prepareXhsResourceAutomation(capability, getModule, list = false) {
  const prepare = async (context) => {
    const module2 = getModule();
    const search = module2.id === "builtin:xhs-search";
    const limit = inputLimit(context.input, list, search);
    const rawFilters = record4(context.input)?.filters;
    const filters = search && rawFilters !== void 0 ? parseXhsSearchFilters(rawFilters) : void 0;
    if (!module2.match(context) || !module2.actions?.[capability]) {
      return fail("\u5F53\u524D\u9875\u9762\u4E0D\u652F\u6301\u8FD9\u9879\u5C0F\u7EA2\u4E66\u8D44\u6E90\u3002", "RESOURCE_UNAVAILABLE");
    }
    const before = await readScope(context, module2);
    if (filters) {
      const plan = planXhsSearchFilters(before.keyword, filters);
      const targetKey = xhsSearchCacheIdentity({ keyword: before.keyword, apiScope: plan.apiScope });
      const now = /* @__PURE__ */ new Date();
      const bucketDate = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      return {
        resourceId: "xhs-search:notes",
        actionId: "download-xhs-search-notes",
        payload: {
          limit: limit ?? 25,
          keyword: before.keyword,
          pageInstanceId: before.pageInstanceId,
          apiScope: plan.apiScope,
          filterSummary: plan.filterSummary,
          requestedFilters: filters,
          syncPageState: true
        },
        cache: { resourceCacheByMediaId: { [XHS_SEARCH_NOTES_RESOURCE_CACHE_KEY]: {
          targetKey,
          bucketDate,
          resourceKind: "xhs.search.notes",
          sourceIdentity: targetKey
        } } }
      };
    }
    const result = await module2.extract(context);
    const after = await readScope(context, module2);
    if (scopeKey(before) !== scopeKey(after)) return fail("\u53D6\u6570\u51C6\u5907\u671F\u95F4\u9875\u9762\u6216\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\u3002", "PAGE_SCOPE_CHANGED");
    if (record4(result?.data)?.availability === "verification-required") {
      return fail("\u5C0F\u7EA2\u4E66\u9700\u8981\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u5C0F\u7EA2\u4E66\u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\u540E\u91CD\u65B0\u53D6\u6570\u3002", "VERIFICATION_REQUIRED");
    }
    const viewModel = result?.viewModel;
    const resource = viewModel?.resources.find((item) => item.actions.some((action2) => action2.capability === capability));
    const action = resource?.actions.find((item) => item.capability === capability && item.type === "download");
    if (!viewModel || !resource || !action || action.defaultState !== "ready") {
      return fail("\u5F53\u524D\u8D44\u6E90\u5C1A\u672A\u5C31\u7EEA\u6216\u6CA1\u6709\u53EF\u83B7\u53D6\u7684\u5185\u5BB9\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u540E\u91CD\u65B0\u64CD\u4F5C\u3002", "RESOURCE_UNAVAILABLE");
    }
    const payload = {
      ...actionPayload2(action, limit),
      // AI 任务页没有侧栏观察；仅在这条执行路径同步页面已累计的搜索结果。
      ...module2.id === "builtin:xhs-search" ? { syncPageState: true } : {}
    };
    if (payload.pageInstanceId !== after.pageInstanceId) return fail("\u9875\u9762\u5DF2\u7ECF\u5237\u65B0\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\u3002", "PAGE_SCOPE_CHANGED");
    if (module2.id === "builtin:xhs-search" && after.selectedNoteType != null && xhsSearchApiScopeNoteType(String(payload.apiScope)) !== after.selectedNoteType) {
      return fail("\u5F53\u524D\u641C\u7D22\u5206\u7C7B\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\u3002", "PAGE_SCOPE_CHANGED");
    }
    return { resourceId: resource.id, actionId: action.id, payload, cache: cacheFor(viewModel, action) };
  };
  return async (context) => {
    try {
      return await prepare(context);
    } catch (error) {
      if (error instanceof XhsResourcePreparationError) throw error;
      if (error instanceof XhsSearchFilterInputError) return fail(error.message, error.errorCode);
      const code = record4(error)?.errorCode;
      if (code === "ACTION_CANCELLED" || error instanceof Error && error.name === "AbortError") {
        return fail("\u672C\u6B21\u53D6\u6570\u5DF2\u53D6\u6D88\u3002", "ACTION_CANCELLED");
      }
      return fail("\u5F53\u524D\u5C0F\u7EA2\u4E66\u9875\u9762\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u672C\u6B21\u53D6\u6570\u672A\u5B8C\u6210\u3002", "RESOURCE_READ_FAILED");
    }
  };
}

// packages/xhs/xhs/creator-profile/action-handler.ts
var import_plugins = require("@dabi/plugins");

// packages/xhs/xhs/creator-profile/actions.ts
var XHS_CREATOR_DOWNLOAD_PROFILE_CAPABILITY = "xhs.creator.downloadProfile";
var XHS_CREATOR_DOWNLOAD_NOTES_CAPABILITY = "xhs.creator.downloadNotes";
var XHS_CREATOR_CANCEL_NOTES_CAPABILITY = "xhs.creator.cancelNotesDownload";
var XHS_CREATOR_PROFILE_RESOURCE_CACHE_KEY = "profile-information";
var XHS_CREATOR_NOTES_RESOURCE_CACHE_KEY = "notes-information";
var XHS_DOWNLOAD_INITIAL_PROGRESS = 8;

// packages/xhs/xhs/creator-profile/detail.ts
function record5(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text4(value) {
  return typeof value === "string" ? value.trim() : "";
}
function number(value) {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function httpsUrl2(value) {
  const url = text4(value);
  return /^https?:\/\//iu.test(url) ? url.replace(/^http:/iu, "https:") : "";
}
function uniqueUrls(values) {
  const seen = /* @__PURE__ */ new Set();
  const urls = [];
  for (const value of values) {
    const url = httpsUrl2(value);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    urls.push(url);
  }
  return urls;
}
function streamEntries(value) {
  const stream = record5(value);
  if (!stream) return [];
  return Object.values(stream).flatMap((entries) => Array.isArray(entries) ? entries.map(record5).filter((item) => Boolean(item)) : []);
}
function selectXhsVideoUrl(value, options = {}) {
  const entries = streamEntries(value);
  const nonWatermarked = entries.filter((entry) => !/^WM_/iu.test(text4(entry.streamDesc) || text4(entry.stream_desc)));
  const candidates = options.allowWatermarkedFallback ? [...nonWatermarked, ...entries.filter((entry) => !nonWatermarked.includes(entry))] : nonWatermarked;
  for (const entry of candidates) {
    const backups = Array.isArray(entry.backupUrls) ? entry.backupUrls : Array.isArray(entry.backup_urls) ? entry.backup_urls : [];
    const url = httpsUrl2(entry.masterUrl) || httpsUrl2(entry.master_url) || uniqueUrls(backups)[0] || "";
    if (url) return url;
  }
  return "";
}
function normalizeXhsNoteImage(value) {
  const raw = record5(value);
  if (!raw) return null;
  const info = Array.isArray(raw.infoList) ? raw.infoList : Array.isArray(raw.info_list) ? raw.info_list : [];
  const dft = info.filter((item) => {
    const scene = text4(record5(item)?.imageScene) || text4(record5(item)?.image_scene);
    return scene === "WB_DFT";
  });
  const prv = info.filter((item) => {
    const scene = text4(record5(item)?.imageScene) || text4(record5(item)?.image_scene);
    return scene === "WB_PRV";
  });
  const rest = info.filter((item) => !dft.includes(item) && !prv.includes(item));
  const urls = uniqueUrls([
    raw.urlDefault,
    raw.url_default,
    ...dft.map((item) => record5(item)?.url),
    raw.url,
    raw.urlPre,
    raw.url_pre,
    ...prv.map((item) => record5(item)?.url),
    ...rest.map((item) => record5(item)?.url)
  ]);
  return urls.length ? {
    urls,
    width: number(raw.width),
    height: number(raw.height),
    livePhoto: raw.livePhoto === true || raw.live_photo === true,
    liveVideoUrl: selectXhsVideoUrl(raw.stream)
  } : null;
}
function noteType2(value, videoUrl, images) {
  if (value === "video" && videoUrl) return "video";
  if ((value === "normal" || value === "image" || value === "note") && images.length) return "image";
  return "unsupported";
}
function normalizeXhsNoteDetail(value, summary) {
  const raw = record5(value);
  const noteId = text4(raw?.noteId) || text4(raw?.note_id);
  if (!raw || noteId !== summary.noteId) return null;
  const video = record5(raw.video);
  const media = record5(video?.media);
  const mediaVideo = record5(media?.video);
  const videoUrl = selectXhsVideoUrl(media?.stream);
  const images = (Array.isArray(raw.imageList) ? raw.imageList : Array.isArray(raw.image_list) ? raw.image_list : []).map(normalizeXhsNoteImage).filter((item) => Boolean(item));
  const user = record5(raw.user);
  const interact = record5(raw.interactInfo) ?? record5(raw.interact_info);
  const tags = (Array.isArray(raw.tagList) ? raw.tagList : Array.isArray(raw.tag_list) ? raw.tag_list : []).map((item) => text4(record5(item)?.name)).filter(Boolean);
  return {
    ...summary,
    type: noteType2(text4(raw.type), videoUrl, images),
    title: text4(raw.title) || summary.title,
    authorName: text4(user?.nickname) || summary.authorName,
    authorId: text4(user?.userId) || text4(user?.user_id),
    likedCount: number(interact?.likedCount ?? interact?.liked_count) ?? summary.likedCount,
    description: text4(raw.desc) || text4(raw.description),
    createTimeMs: number(raw.time),
    lastUpdateTimeMs: number(raw.lastUpdateTime ?? raw.last_update_time),
    ipLocation: text4(raw.ipLocation) || text4(raw.ip_location),
    commentCount: number(interact?.commentCount ?? interact?.comment_count),
    collectedCount: number(interact?.collectedCount ?? interact?.collected_count),
    shareCount: number(interact?.shareCount ?? interact?.share_count),
    durationSeconds: number(video?.duration) ?? number(media?.duration) ?? number(mediaVideo?.duration),
    videoUrl,
    images,
    tags
  };
}
function buildXhsNoteDetailFetchJs(noteUrl, noteId) {
  return String.raw`(async () => {
    const noteUrl = ${JSON.stringify(noteUrl)};
    const noteId = ${JSON.stringify(noteId)};
    const sanitize = (source) => {
      let out = '';
      let quoted = false;
      let escaped = false;
      for (let index = 0; index < source.length;) {
        const char = source[index];
        if (quoted) {
          out += char;
          if (escaped) escaped = false;
          else if (char === '\\') escaped = true;
          else if (char === '"') quoted = false;
          index += 1;
          continue;
        }
        if (char === '"') {
          quoted = true;
          out += char;
          index += 1;
          continue;
        }
        // 只转换已确认的空集合；非空集合仍解析失败，避免静默丢失数据。
        const emptyCollection = ['new Map([])', 'new Set([])'].find((token) => source.startsWith(token, index));
        if (emptyCollection) {
          const before = source[index - 1] || '';
          const after = source[index + emptyCollection.length] || '';
          if (!/[A-Za-z0-9_$]/.test(before) && !/[A-Za-z0-9_$]/.test(after)) {
            out += emptyCollection.startsWith('new Set') ? '[]' : '{}';
            index += emptyCollection.length;
            continue;
          }
        }
        const token = source.startsWith('undefined', index)
          ? 'undefined'
          : source.startsWith('NaN', index)
            ? 'NaN'
            : '';
        if (token) {
          const before = source[index - 1] || '';
          const after = source[index + token.length] || '';
          if (!/[A-Za-z0-9_$]/.test(before) && !/[A-Za-z0-9_$]/.test(after)) {
            out += 'null';
            index += token.length;
            continue;
          }
        }
        out += char;
        index += 1;
      }
      return out;
    };
    try {
      const response = await fetch(noteUrl, { credentials: 'include' });
      // fetch 会自动跟随跳转；验证码页本身返回 200，不能把它当作笔记 HTML。
      if (response.url && new URL(response.url).pathname === '/website-login/captcha') {
        return { ok: false, status: response.status, error: 'NOTE_VERIFICATION_REQUIRED' };
      }
      const html = await response.text();
      if (!response.ok) return { ok: false, status: response.status, error: 'NOTE_PAGE_HTTP_ERROR' };
      const documentValue = new DOMParser().parseFromString(html, 'text/html');
      const script = Array.from(documentValue.scripts).find((item) => (item.textContent || '').includes('window.__INITIAL_STATE__='));
      const source = script?.textContent || '';
      const marker = 'window.__INITIAL_STATE__=';
      const start = source.indexOf(marker);
      if (start < 0) return { ok: false, error: 'NOTE_STATE_NOT_FOUND' };
      const serialized = source.slice(start + marker.length).trim().replace(/;\s*$/u, '');
      const state = JSON.parse(sanitize(serialized));
      const note = state?.note?.noteDetailMap?.[noteId]?.note;
      if (!note || note.noteId !== noteId) return { ok: false, error: 'NOTE_DETAIL_NOT_FOUND' };
      return { ok: true, note };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  })()`;
}

// packages/xhs/xhs/creator-profile/page-actions.ts
var XHS_CREATOR_SCROLL_JS = String.raw`(async () => {
  const items = Array.from(document.querySelectorAll('#userPostedFeeds > section'));
  const target = items[items.length - 1];
  if (!target || typeof target.scrollIntoView !== 'function') return { ok: false, error: 'CREATOR_LIST_NOT_FOUND' };
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const waitMs = 1000 + Math.floor(Math.random() * 2001);
  await new Promise((resolve) => setTimeout(resolve, waitMs));
  const latestItems = Array.from(document.querySelectorAll('#userPostedFeeds > section'));
  const latestTarget = latestItems[latestItems.length - 1];
  return { ok: true, advanced: Boolean(latestTarget && latestTarget !== target), url: location.href };
})()`;

// packages/xhs/xhs/creator-profile/action-handler.ts
var activeDownloadsByTab = /* @__PURE__ */ new Map();
var XHS_NOTE_MIN_INTERVAL_MS = 3e3;
var XHS_NOTE_MAX_INTERVAL_MS = 5e3;
function xhsNoteDownloadIntervalMs(randomValue = Math.random()) {
  return XHS_NOTE_MIN_INTERVAL_MS + Math.floor(randomValue * (XHS_NOTE_MAX_INTERVAL_MS - XHS_NOTE_MIN_INTERVAL_MS + 1));
}
function record6(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}
function parseProfile(value) {
  const raw = record6(value);
  const userId = cleanString(raw?.userId);
  if (!raw || !userId) return null;
  return {
    userId,
    redId: cleanString(raw.redId),
    nickname: cleanString(raw.nickname),
    description: cleanString(raw.description),
    avatarUrl: cleanString(raw.avatarUrl),
    gender: cleanString(raw.gender),
    ipLocation: cleanString(raw.ipLocation),
    tags: Array.isArray(raw.tags) ? raw.tags.map(cleanString).filter(Boolean) : [],
    followingCount: cleanString(raw.followingCount),
    followerCount: cleanString(raw.followerCount),
    engagementCount: cleanString(raw.engagementCount)
  };
}
function parseProfilePayload(value) {
  const raw = record6(value);
  const profile = parseProfile(value);
  const pageInstanceId = cleanString(raw?.pageInstanceId);
  return profile?.redId && pageInstanceId ? { profile, pageInstanceId } : null;
}
function parseNotesPayload(value) {
  const raw = record6(value);
  const limit = Math.floor(Number(raw?.limit));
  const userId = cleanString(raw?.userId);
  const pageInstanceId = cleanString(raw?.pageInstanceId);
  const apiScope = raw?.apiScope === "notes" ? "notes" : null;
  const creatorRedId = cleanString(raw?.creatorRedId);
  if (!raw || limit <= 0 || limit > 100 || !userId || !pageInstanceId || !apiScope || !creatorRedId) return null;
  return {
    limit,
    userId,
    pageInstanceId,
    apiScope,
    creatorName: cleanString(raw.creatorName),
    creatorRedId
  };
}
function throwIfCancelled(signal) {
  if (!signal.aborted) return;
  const error = new Error("\u52A8\u4F5C\u5DF2\u53D6\u6D88");
  error.errorCode = "ACTION_CANCELLED";
  throw error;
}
function waitForDownload(ms, signal) {
  throwIfCancelled(signal);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      try {
        throwIfCancelled(signal);
      } catch (error) {
        reject(error);
      }
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
function safeName(value, fallback) {
  const cleaned = value.replace(/[\\/:*?"<>|\r\n]+/gu, " ").replace(/\s+/gu, " ").trim();
  return (cleaned || fallback).slice(0, 72);
}
function fileStem(value, fallback) {
  const compact = value.replace(/[^\p{Script=Han}A-Za-z0-9]+/gu, "");
  const fallbackCompact = fallback.replace(/[^\p{Script=Han}A-Za-z0-9]+/gu, "");
  return (compact || fallbackCompact || "\u7B14\u8BB0").slice(0, 72);
}
function dateStamp(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function fileNameFromPath(value) {
  return value.split(/[\\/]/u).pop() || value;
}
function parentDirectory(value) {
  const normalized = value.replace(/[\\/]+$/u, "");
  const separator = Math.max(normalized.lastIndexOf("/"), normalized.lastIndexOf("\\"));
  return separator > 0 ? normalized.slice(0, separator) : "";
}
function markdownCodeSpan(value) {
  const longestFence = Math.max(0, ...Array.from(value.matchAll(/`+/gu), (match) => match[0].length));
  const fence = "`".repeat(longestFence + 1);
  const content = value.startsWith("`") || value.endsWith("`") ? ` ${value} ` : value;
  return `${fence}${content}${fence}`;
}
function markdownImagePath(value) {
  return `./${encodeURI(fileNameFromPath(value)).replace(/\(/gu, "%28").replace(/\)/gu, "%29")}`;
}
function infoValue(value) {
  return value == null || value === "" ? "\u2014" : String(value);
}
function profilePath(profile) {
  const creatorId = safeName(profile.redId, profile.redId);
  return ["\u5C0F\u7EA2\u4E66", "\u535A\u4E3B", `${safeName(profile.nickname, creatorId)}-${creatorId}`].join("/");
}
function notesPath(payload) {
  const creatorId = safeName(payload.creatorRedId, payload.creatorRedId);
  return ["\u5C0F\u7EA2\u4E66", "\u535A\u4E3B", `${safeName(payload.creatorName, creatorId)}-${creatorId}`, dateStamp()].join("/");
}
function normalizedIpLocation(value) {
  return value.replace(/^IP\s*属地\s*[:：]\s*/u, "").trim();
}
function buildXhsCreatorProfileMarkdown(profile, avatarPath) {
  return [
    "# \u5C0F\u7EA2\u4E66\u535A\u4E3B\u4FE1\u606F",
    "",
    ...avatarPath ? [`![\u535A\u4E3B\u5934\u50CF](${markdownImagePath(avatarPath)})`, ""] : [],
    "## \u57FA\u672C\u4FE1\u606F",
    "",
    `- \u6635\u79F0\uFF1A${infoValue(profile.nickname)}`,
    `- \u5C0F\u7EA2\u4E66\u53F7\uFF1A${infoValue(profile.redId)}`,
    `- \u6027\u522B\uFF1A${infoValue(profile.gender)}`,
    `- IP\u5C5E\u5730\uFF1A${infoValue(normalizedIpLocation(profile.ipLocation))}`,
    ...profile.tags.length ? [`- \u6807\u7B7E\uFF1A${profile.tags.join("\u3001")}`] : [],
    "",
    "## \u7B80\u4ECB",
    "",
    infoValue(profile.description),
    "",
    "## \u6570\u636E\u6982\u89C8",
    "",
    `- \u5173\u6CE8\u6570\uFF1A${infoValue(profile.followingCount)}`,
    `- \u7C89\u4E1D\u6570\uFF1A${infoValue(profile.followerCount)}`,
    `- \u83B7\u8D5E\u4E0E\u6536\u85CF\uFF1A${infoValue(profile.engagementCount)}`,
    "",
    "## \u4E3B\u9875",
    "",
    `[\u6253\u5F00\u5C0F\u7EA2\u4E66\u4E3B\u9875](https://www.xiaohongshu.com/user/profile/${profile.userId})`,
    ""
  ].join("\n");
}
function profileReferenceMarkdown(markdownFiles, avatarFiles) {
  return [
    "- @\u535A\u4E3B\u4FE1\u606F\uFF1A\u8D44\u6E90\u5DF2\u751F\u6210\u3002",
    ...markdownFiles.map((file) => `  - Markdown \u6587\u4EF6\uFF1A${markdownCodeSpan(file)}`),
    ...avatarFiles.map((file) => `  - \u5934\u50CF\u6587\u4EF6\uFF1A${markdownCodeSpan(file)}`)
  ].join("\n");
}
async function currentPage2() {
  try {
    return await (0, import_plugins.evalPage)(XHS_CREATOR_SCOPE_PROBE_JS);
  } catch {
    return null;
  }
}
async function downloadProfile(payload) {
  const runId = `sidepanel-action:${XHS_CREATOR_DOWNLOAD_PROFILE_CAPABILITY}:${Date.now()}`;
  const page = await currentPage2();
  if (!page?.userId) return { status: "error", runId, errorCode: "CREATOR_PAGE_NOT_READY", message: "\u65E0\u6CD5\u786E\u8BA4\u5F53\u524D\u5C0F\u7EA2\u4E66\u535A\u4E3B\u4E3B\u9875\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u70B9\u51FB" };
  if (page.loginRequired) return { status: "error", runId, errorCode: "LOGIN_REQUIRED", message: "\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66" };
  if (page.userId !== payload.profile.userId || page.pageInstanceId !== payload.pageInstanceId) {
    return { status: "error", runId, errorCode: "CREATOR_SCOPE_CHANGED", message: "\u9875\u9762\u5DF2\u7ECF\u5237\u65B0\u6216\u5207\u6362\u535A\u4E3B\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" };
  }
  const path = profilePath(payload.profile);
  (0, import_plugins.updateActionStatus)({ phase: "running", progress: 45, message: "\u6B63\u5728\u4E0B\u8F7D\u535A\u4E3B\u5934\u50CF" });
  const avatar = payload.profile.avatarUrl ? await (0, import_plugins.saveImages)({
    mode: "files",
    path,
    items: [{ url: payload.profile.avatarUrl, fileName: "\u5934\u50CF", title: `${payload.profile.nickname || "\u535A\u4E3B"}\u5934\u50CF` }]
  }).catch(() => ({ ok: false, saved: [], failed: [], dataDir: void 0 })) : { ok: true, saved: [], failed: [], dataDir: void 0 };
  const avatarFiles = avatar.saved.map((file) => file.path);
  (0, import_plugins.updateActionStatus)({ phase: "running", progress: 78, message: "\u6B63\u5728\u751F\u6210\u535A\u4E3B\u4FE1\u606F Markdown" });
  const markdown = await (0, import_plugins.saveMarkdown)({
    path,
    fileName: "\u535A\u4E3B\u4FE1\u606F",
    markdown: buildXhsCreatorProfileMarkdown(payload.profile, avatarFiles[0]),
    resourceCacheKey: XHS_CREATOR_PROFILE_RESOURCE_CACHE_KEY
  }).catch(() => ({ ok: false, saved: [], dataDir: void 0, message: "\u535A\u4E3B\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25" }));
  const markdownFile = markdown.saved[0];
  if (!markdown.ok || !markdownFile) {
    return { status: "error", runId, errorCode: "PROFILE_SAVE_FAILED", message: "\u535A\u4E3B\u4FE1\u606F Markdown \u751F\u6210\u5931\u8D25" };
  }
  const markdownFiles = [markdownFile.path];
  return {
    status: "done",
    runId,
    progress: 100,
    count: 1,
    outputFiles: [...markdownFiles, ...avatarFiles],
    dataDir: parentDirectory(markdownFile.path),
    fileIds: [markdownFile, ...avatar.saved].map((file) => file.fileId).filter((id) => Boolean(id)),
    message: payload.profile.avatarUrl && avatarFiles.length === 0 ? "\u535A\u4E3B\u4FE1\u606F Markdown \u5DF2\u751F\u6210\uFF1B\u5934\u50CF\u4E0B\u8F7D\u5931\u8D25" : payload.profile.avatarUrl ? "\u535A\u4E3B\u4FE1\u606F Markdown \u548C\u5934\u50CF\u5DF2\u4FDD\u5B58" : "\u535A\u4E3B\u4FE1\u606F Markdown \u5DF2\u751F\u6210\uFF1B\u9875\u9762\u6CA1\u6709\u63D0\u4F9B\u5934\u50CF",
    context: {
      referenceOutputFiles: markdownFiles,
      referenceMarkdown: profileReferenceMarkdown(markdownFiles, avatarFiles),
      persistReferenceResult: true,
      referenceResourceCacheKey: XHS_CREATOR_PROFILE_RESOURCE_CACHE_KEY
    }
  };
}
async function validateCurrentPage(payload) {
  const page = await currentPage2();
  if (!page?.userId) return { errorCode: "CREATOR_PAGE_NOT_READY", error: "\u65E0\u6CD5\u786E\u8BA4\u5F53\u524D\u5C0F\u7EA2\u4E66\u535A\u4E3B\u4E3B\u9875\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u70B9\u51FB" };
  if (page.loginRequired) return { errorCode: "LOGIN_REQUIRED", error: "\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66" };
  if (page.userId !== payload.userId || page.pageInstanceId !== payload.pageInstanceId) {
    return { errorCode: "CREATOR_SCOPE_CHANGED", error: "\u9875\u9762\u5DF2\u7ECF\u5237\u65B0\u6216\u5207\u6362\u535A\u4E3B\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" };
  }
  if (!isXhsCreatorNotesSurface(page)) return { errorCode: "CREATOR_TAB_CHANGED", error: "\u5F53\u524D\u5DF2\u7ECF\u79BB\u5F00\u201C\u7B14\u8BB0\u201D\u9875\u7B7E\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
  return null;
}
function stateMatchesPayload(state, payload) {
  return state?.userId === payload.userId && state.pageInstanceId === payload.pageInstanceId && state.notes?.apiScope === payload.apiScope;
}
function stateMarker(state, payload) {
  if (!stateMatchesPayload(state, payload)) return "";
  return JSON.stringify([
    state.notes.hasMore,
    state.notes.items.map((item) => item.noteId),
    state.notes.pages.map((page) => [page.cursor, page.nextCursor, page.hasMore, page.items.map((item) => item.noteId)])
  ]);
}
async function waitForStateChange(context, payload, previousMarker, signal) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    throwIfCancelled(signal);
    const state = readXhsCreatorState(context.tabId, payload.pageInstanceId);
    if (stateMarker(state, payload) !== previousMarker) return state;
    await waitForDownload(250, signal);
  }
  return readXhsCreatorState(context.tabId, payload.pageInstanceId);
}
async function collectNotes(context, payload, signal) {
  const pageError = await validateCurrentPage(payload);
  if (pageError) return { items: [], ...pageError };
  let state = readXhsCreatorState(context.tabId, payload.pageInstanceId);
  if (!stateMatchesPayload(state, payload)) {
    return { items: [], errorCode: "CREATOR_DATA_NOT_READY", error: "\u5F53\u524D\u7B14\u8BB0\u63A5\u53E3\u6570\u636E\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u64CD\u4F5C" };
  }
  let items = [...state.notes.items];
  let hasMore = state.notes.hasMore;
  let noProgress = 0;
  while (items.length < payload.limit && hasMore !== false && noProgress < 3) {
    throwIfCancelled(signal);
    const scopeError = await validateCurrentPage(payload);
    if (scopeError) return { items: [], ...scopeError };
    if (items.slice(0, payload.limit).some((item) => item.type === "unsupported")) {
      return { items: [], errorCode: "CREATOR_NOTE_TYPE_UNSUPPORTED", error: "\u5F53\u524D\u7ED3\u679C\u4E2D\u51FA\u73B0\u672A\u9A8C\u8BC1\u7684\u7B14\u8BB0\u7C7B\u578B\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
    }
    const before = items.length;
    const marker = stateMarker(state, payload);
    const scroll = await import_plugins.browser.eval(XHS_CREATOR_SCROLL_JS).then(record6).catch(() => null);
    if (scroll?.ok !== true) return { items: [], errorCode: "CREATOR_LIST_NOT_FOUND", error: "\u6CA1\u6709\u627E\u5230\u5F53\u524D\u535A\u4E3B\u7684\u7B14\u8BB0\u5217\u8868\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
    state = await waitForStateChange(context, payload, marker, signal);
    if (!stateMatchesPayload(state, payload)) return { items: [], errorCode: "CREATOR_SCOPE_CHANGED", error: "\u5904\u7406\u8FC7\u7A0B\u4E2D\u7B14\u8BB0\u6570\u636E\u8303\u56F4\u53D1\u751F\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
    items = [...state.notes.items];
    hasMore = state.notes.hasMore;
    noProgress = items.length > before ? 0 : scroll?.advanced === true ? noProgress : noProgress + 1;
    (0, import_plugins.updateActionStatus)({
      phase: "running",
      progress: XHS_DOWNLOAD_INITIAL_PROGRESS,
      message: `\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u7B14\u8BB0\uFF0C\u5DF2\u53D6\u5F97 ${Math.min(items.length, payload.limit)} \u6761`
    });
  }
  const selected = items.slice(0, payload.limit);
  if (selected.some((item) => item.type === "unsupported")) {
    return { items: [], errorCode: "CREATOR_NOTE_TYPE_UNSUPPORTED", error: "\u5F53\u524D\u7ED3\u679C\u4E2D\u51FA\u73B0\u672A\u9A8C\u8BC1\u7684\u7B14\u8BB0\u7C7B\u578B\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
  }
  if (selected.length < payload.limit && hasMore !== false) {
    return { items: [], errorCode: "CREATOR_DATA_INCOMPLETE", error: `\u7B14\u8BB0\u63A5\u53E3\u53EA\u53D6\u5F97 ${selected.length} \u6761\uFF0C\u672A\u8FBE\u5230\u672C\u6B21\u8981\u6C42\u7684 ${payload.limit} \u6761\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62` };
  }
  return { items: selected };
}
async function readNoteDetail(summary) {
  const result = await (0, import_plugins.evalPage)(buildXhsNoteDetailFetchJs(summary.noteUrl, summary.noteId)).then(record6).catch(() => null);
  return result?.ok === true ? normalizeXhsNoteDetail(result.note, summary) : null;
}
function formatTime(milliseconds) {
  return milliseconds == null ? "" : new Date(milliseconds).toLocaleString("zh-CN", { hour12: false });
}
function buildXhsNoteMarkdown(detail, savedImages) {
  const title = detail.title || detail.description.split(/\r?\n/u)[0]?.trim() || `\u7B14\u8BB0 ${detail.noteId}`;
  return [
    `# ${title.replace(/^#+\s*/u, "")}`,
    "",
    `- \u4F5C\u8005\uFF1A${detail.authorName || "\u2014"}`,
    `- \u53D1\u5E03\u65F6\u95F4\uFF1A${formatTime(detail.createTimeMs) || "\u2014"}`,
    `- \u7B14\u8BB0\u94FE\u63A5\uFF1A${detail.noteUrl}`,
    `- IP\u5C5E\u5730\uFF1A${normalizedIpLocation(detail.ipLocation) || "\u2014"}`,
    `- \u70B9\u8D5E\uFF1A${infoValue(detail.likedCount)}`,
    `- \u8BC4\u8BBA\uFF1A${infoValue(detail.commentCount)}`,
    `- \u6536\u85CF\uFF1A${infoValue(detail.collectedCount)}`,
    `- \u5206\u4EAB\uFF1A${infoValue(detail.shareCount)}`,
    ...detail.tags.length ? [`- \u8BDD\u9898\uFF1A${detail.tags.join("\u3001")}`] : [],
    "",
    "## \u7B14\u8BB0\u6B63\u6587",
    "",
    detail.description || "\u2014",
    ...savedImages.length ? [
      "",
      "## \u56FE\u7247",
      "",
      ...savedImages.flatMap((imagePath, index) => [`![\u56FE\u7247 ${index + 1}](${markdownImagePath(imagePath)})`, ""])
    ] : []
  ].join("\n").trimEnd() + "\n";
}
async function saveVideoNote(detail, sequence, path) {
  const fileName = `${String(sequence).padStart(3, "0")}_${fileStem(detail.title || detail.description, detail.noteId)}.mp4`;
  if (!detail.videoUrl) return failedOutcome(detail, detail, sequence, fileName);
  try {
    const result = await (0, import_plugins.saveVideos)({
      id: `xhs-creator-${detail.noteId}`,
      path,
      items: [{ url: detail.videoUrl, kind: "mp4", title: detail.title || detail.description, cover: detail.coverUrl, filename: fileName }]
    });
    const saved = result.saved[0];
    return {
      summary: detail,
      detail,
      sequence,
      fileName: saved?.path ? fileNameFromPath(saved.path) : fileName,
      path: saved?.path ?? "",
      dataDir: result.dataDir ?? "",
      outputFiles: saved?.path ? [saved.path] : [],
      fileIds: [],
      imageSuccess: 0,
      imageFailed: 0
    };
  } catch {
    return failedOutcome(detail, detail, sequence, fileName);
  }
}
function failedOutcome(summary, detail, sequence, fileName = "") {
  return { summary, detail, sequence, fileName, path: "", dataDir: "", outputFiles: [], fileIds: [], imageSuccess: 0, imageFailed: detail?.images.length ?? 0 };
}
async function saveOneImage(detail, imageIndex, path, signal) {
  const image = detail.images[imageIndex];
  const fileName = `\u56FE\u7247_${String(imageIndex + 1).padStart(2, "0")}`;
  const title = `${detail.title || detail.noteId} \u56FE\u7247 ${imageIndex + 1}`;
  for (const url of image.urls) {
    throwIfCancelled(signal);
    const result = await (0, import_plugins.saveImages)({ mode: "files", path, items: [{ url, fileName, title }] }).catch(() => null);
    const saved = result?.saved[0];
    if (saved?.path) return { path: saved.path, ...saved.fileId ? { fileId: saved.fileId } : {} };
  }
  if (image.urls[0]) {
    await waitForDownload(300, signal);
    const result = await (0, import_plugins.saveImages)({ mode: "files", path, items: [{ url: image.urls[0], fileName, title }] }).catch(() => null);
    const saved = result?.saved[0];
    if (saved?.path) return { path: saved.path, ...saved.fileId ? { fileId: saved.fileId } : {} };
  }
  return null;
}
async function saveImageNote(detail, sequence, rootPath, signal) {
  const folderName = `${String(sequence).padStart(3, "0")}_${fileStem(detail.title || detail.description, detail.noteId)}`;
  const path = `${rootPath}/${folderName}`;
  const savedImages = [];
  for (let index = 0; index < detail.images.length; index += 1) {
    const saved = await saveOneImage(detail, index, path, signal);
    if (saved) savedImages.push(saved);
  }
  const savedImagePaths = savedImages.map((file) => file.path);
  const markdown = await (0, import_plugins.saveMarkdown)({
    path,
    fileName: "\u7B14\u8BB0",
    markdown: buildXhsNoteMarkdown(detail, savedImagePaths)
  }).catch(() => ({ ok: false, saved: [], dataDir: void 0, message: "Markdown \u4FDD\u5B58\u5931\u8D25" }));
  const markdownFile = markdown.saved[0];
  return {
    summary: detail,
    detail,
    sequence,
    fileName: markdownFile?.path ? fileNameFromPath(markdownFile.path) : "\u7B14\u8BB0.md",
    path: markdownFile?.path ?? "",
    dataDir: parentDirectory(markdown.dataDir || parentDirectory(savedImagePaths[0] ?? "")),
    outputFiles: [...savedImagePaths, ...markdown.saved.map((file) => file.path)],
    fileIds: [...savedImages, ...markdown.saved].map((file) => file.fileId).filter((id) => Boolean(id)),
    imageSuccess: savedImagePaths.length,
    imageFailed: Math.max(0, detail.images.length - savedImagePaths.length)
  };
}
async function saveNotesInOrder(context, items, path, payload, signal) {
  const outcomes = [];
  for (let index = 0; index < items.length; index += 1) {
    throwIfCancelled(signal);
    const scopeError2 = await validateCurrentPage(payload);
    if (scopeError2) return { outcomes, scopeError: scopeError2 };
    const summary = items[index];
    (0, import_plugins.updateActionStatus)({
      phase: "running",
      progress: Math.round(XHS_DOWNLOAD_INITIAL_PROGRESS + index / items.length * (100 - XHS_DOWNLOAD_INITIAL_PROGRESS)),
      message: `\u6B63\u5728\u8BFB\u53D6\u5E76\u4E0B\u8F7D\u7B14\u8BB0 ${index + 1}/${items.length}`
    });
    const detail = await readNoteDetail(summary);
    throwIfCancelled(signal);
    if (!detail || detail.type === "unsupported") {
      outcomes.push(failedOutcome(summary, detail, index + 1));
    } else {
      outcomes.push(detail.type === "video" ? await saveVideoNote(detail, index + 1, path) : await saveImageNote(detail, index + 1, path, signal));
    }
    if (index < items.length - 1) {
      await waitForDownload(xhsNoteDownloadIntervalMs(), signal);
    }
  }
  const scopeError = await validateCurrentPage(payload);
  return scopeError ? { outcomes, scopeError } : { outcomes };
}
function notesCsv(outcomes) {
  const columns = [
    ["sequence", "\u5E8F\u53F7", "integer"],
    ["noteId", "\u7B14\u8BB0 ID", "text"],
    ["type", "\u7B14\u8BB0\u7C7B\u578B", "text"],
    ["title", "\u6807\u9898", "text"],
    ["description", "\u7B14\u8BB0\u6B63\u6587", "text"],
    ["createTime", "\u53D1\u5E03\u65F6\u95F4", "text"],
    ["likedCount", "\u70B9\u8D5E\u6570", "integer"],
    ["commentCount", "\u8BC4\u8BBA\u6570", "integer"],
    ["collectedCount", "\u6536\u85CF\u6570", "integer"],
    ["shareCount", "\u5206\u4EAB\u6570", "integer"],
    ["duration", "\u89C6\u9891\u65F6\u957F\uFF08\u79D2\uFF09", "number"],
    ["imageCount", "\u56FE\u7247\u6570", "integer"],
    ["tags", "\u8BDD\u9898", "text"],
    ["noteUrl", "\u7B14\u8BB0\u94FE\u63A5", "text"],
    ["fileName", "\u672C\u5730\u6587\u4EF6\u540D", "text"],
    ["downloadPath", "\u672C\u5730\u4FDD\u5B58\u8DEF\u5F84", "text"]
  ].map(([key, header, format]) => ({ key, header, format }));
  return {
    fileName: "\u7B14\u8BB0\u4FE1\u606F",
    columns,
    rows: outcomes.map((outcome) => {
      const detail = outcome.detail;
      return {
        sequence: outcome.sequence,
        noteId: outcome.summary.noteId,
        type: detail?.type === "video" ? "\u89C6\u9891" : detail?.type === "image" ? "\u56FE\u6587" : "\u672A\u8BFB\u53D6",
        title: detail?.title ?? outcome.summary.title,
        description: detail?.description ?? "",
        createTime: formatTime(detail?.createTimeMs ?? null),
        likedCount: detail?.likedCount ?? outcome.summary.likedCount ?? "",
        commentCount: detail?.commentCount ?? "",
        collectedCount: detail?.collectedCount ?? "",
        shareCount: detail?.shareCount ?? "",
        duration: detail?.durationSeconds ?? "",
        imageCount: detail?.images.length ?? "",
        tags: detail?.tags.join("\u3001") ?? "",
        noteUrl: outcome.summary.noteUrl,
        fileName: outcome.path ? outcome.fileName : "",
        downloadPath: outcome.path
      };
    })
  };
}
function notesReferenceMarkdown(dataDir, outcomes, csvFiles) {
  const noteFiles = outcomes.flatMap((outcome) => outcome.path ? [outcome.path] : []);
  return [
    "- @\u7B14\u8BB0\u4FE1\u606F\uFF1A\u8D44\u6E90\u5DF2\u751F\u6210\u3002",
    `  - \u4FDD\u5B58\u76EE\u5F55\uFF1A${dataDir ? markdownCodeSpan(dataDir) : "\u672A\u8FD4\u56DE"}`,
    `  - \u7B14\u8BB0\u6570\u91CF\uFF1A${outcomes.length} \u6761`,
    ...csvFiles.map((file) => `  - \u660E\u7EC6\u5217\u8868\uFF1A${markdownCodeSpan(file)}`),
    ...noteFiles.length ? ["  - \u7B14\u8BB0\u660E\u7EC6\uFF1A", ...noteFiles.map((file) => `    - ${markdownCodeSpan(file)}`)] : []
  ].join("\n");
}
async function downloadNotes(context, payload, signal) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  (0, import_plugins.updateActionStatus)({ phase: "running", progress: XHS_DOWNLOAD_INITIAL_PROGRESS, message: `\u6B63\u5728\u83B7\u53D6\u524D ${payload.limit} \u6761\u7B14\u8BB0` });
  const collected = await collectNotes(context, payload, signal);
  if (collected.error) return { status: "error", runId, errorCode: collected.errorCode ?? "CREATOR_NOTES_FAILED", message: collected.error };
  if (!collected.items.length) return { status: "error", runId, errorCode: "NO_RESULTS", message: "\u5F53\u524D\u6CA1\u6709\u53D6\u5F97\u53EF\u4E0B\u8F7D\u7684\u516C\u5F00\u7B14\u8BB0" };
  const path = notesPath(payload);
  const savedNotes = await saveNotesInOrder(context, collected.items, path, payload, signal);
  if (savedNotes.scopeError) return { status: "error", runId, errorCode: savedNotes.scopeError.errorCode, message: savedNotes.scopeError.error };
  throwIfCancelled(signal);
  const csv = await (0, import_plugins.saveCSV)({
    path,
    tables: [notesCsv(savedNotes.outcomes)],
    resourceCacheKey: XHS_CREATOR_NOTES_RESOURCE_CACHE_KEY
  }).catch(() => ({ ok: false, saved: [], dataDir: void 0, message: "CSV \u751F\u6210\u5931\u8D25" }));
  throwIfCancelled(signal);
  const csvFile = csv.saved[0];
  if (!csv.ok || !csvFile) {
    return { status: "error", runId, errorCode: "NOTES_INDEX_SAVE_FAILED", message: "\u7B14\u8BB0\u4FE1\u606F CSV \u751F\u6210\u5931\u8D25" };
  }
  const csvFiles = [csvFile.path];
  const mediaFiles = savedNotes.outcomes.flatMap((outcome) => outcome.outputFiles);
  const outputFiles = [...csvFiles, ...mediaFiles];
  const fileIds = [csvFile.fileId, ...savedNotes.outcomes.flatMap((outcome) => outcome.fileIds)].filter(Boolean);
  const mediaFailed = savedNotes.outcomes.filter((outcome) => !outcome.path).length;
  const imageFailed = savedNotes.outcomes.reduce((total, outcome) => total + outcome.imageFailed, 0);
  const dataDir = parentDirectory(csvFile.path);
  return {
    status: "done",
    runId,
    progress: 100,
    count: savedNotes.outcomes.length - mediaFailed,
    collectedCount: savedNotes.outcomes.length,
    outputFiles,
    dataDir,
    fileIds,
    message: [
      `\u5B9E\u9645\u53D6\u5F97 ${savedNotes.outcomes.length} \u6761\u7B14\u8BB0`,
      `\u7B14\u8BB0\u6587\u4EF6\u6210\u529F ${savedNotes.outcomes.length - mediaFailed} \u6761`,
      `\u5931\u8D25 ${mediaFailed} \u6761`,
      imageFailed ? `\u56FE\u7247\u5931\u8D25 ${imageFailed} \u5F20` : "",
      "CSV \u5DF2\u751F\u6210"
    ].filter(Boolean).join("\uFF1B"),
    context: {
      plannedCount: payload.limit,
      actualCount: savedNotes.outcomes.length,
      successCount: savedNotes.outcomes.length - mediaFailed,
      failedCount: mediaFailed,
      imageFailedCount: imageFailed,
      referenceOutputFiles: csvFiles,
      referenceMarkdown: notesReferenceMarkdown(dataDir, savedNotes.outcomes, csvFiles),
      persistReferenceResult: true,
      referenceResourceCacheKey: XHS_CREATOR_NOTES_RESOURCE_CACHE_KEY
    }
  };
}
var runXhsCreatorAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === XHS_CREATOR_DOWNLOAD_PROFILE_CAPABILITY) {
    (0, import_plugins.updateActionStatus)({ phase: "running", progress: XHS_DOWNLOAD_INITIAL_PROGRESS, message: "\u6B63\u5728\u8BFB\u53D6\u535A\u4E3B\u4FE1\u606F" });
    const payload2 = parseProfilePayload(context.payload);
    return payload2 ? downloadProfile(payload2) : { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u535A\u4E3B\u4FE1\u606F\u65E0\u6548" };
  }
  if (context.capability === XHS_CREATOR_CANCEL_NOTES_CAPABILITY) {
    if (!context.tabId) return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u4E0B\u8F7D\u7684\u5C0F\u7EA2\u4E66\u9875\u9762" };
    const active = activeDownloadsByTab.get(context.tabId);
    if (!active) return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u4E0B\u8F7D\u4EFB\u52A1\u5DF2\u7ECF\u7ED3\u675F" };
    active.controller.abort();
    await active.finished;
    return { status: "done", runId };
  }
  if (context.capability !== XHS_CREATOR_DOWNLOAD_NOTES_CAPABILITY) {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5C0F\u7EA2\u4E66\u535A\u4E3B\u52A8\u4F5C" };
  }
  const payload = parseNotesPayload(context.payload);
  if (!payload) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u4E0B\u8F7D\u6761\u6570\u6216\u5F53\u524D\u7B14\u8BB0\u4FE1\u606F\u65E0\u6548" };
  if (!context.tabId) return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u8981\u4E0B\u8F7D\u7684\u5C0F\u7EA2\u4E66\u9875\u9762" };
  if (activeDownloadsByTab.has(context.tabId)) {
    return { status: "error", runId, errorCode: "ACTION_ALREADY_RUNNING", message: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u9875\u9762\u5DF2\u6709\u4E0B\u8F7D\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C" };
  }
  const controller = new AbortController();
  let finish;
  const finished = new Promise((resolve) => {
    finish = resolve;
  });
  activeDownloadsByTab.set(context.tabId, { controller, finished });
  try {
    return await downloadNotes(context, payload, controller.signal);
  } catch (error) {
    if (controller.signal.aborted) return { status: "error", runId, errorCode: "ACTION_CANCELLED", message: "\u52A8\u4F5C\u5DF2\u53D6\u6D88" };
    throw error;
  } finally {
    const active = activeDownloadsByTab.get(context.tabId);
    if (active?.controller === controller) activeDownloadsByTab.delete(context.tabId);
    finish();
  }
};

// packages/xhs/xhs/creator-profile/passive-observation.ts
var import_node_buffer2 = require("node:buffer");

// packages/xhs/xhs/creator-profile/viewmodel.ts
function formattedCount(value) {
  const digits = value.replace(/,/gu, "").trim();
  return /^\d+$/u.test(digits) ? digits.replace(/\B(?=(\d{3})+(?!\d))/gu, ",") : value;
}
function notesPayload(data, limit) {
  return {
    limit,
    userId: data.userId,
    pageInstanceId: data.pageInstanceId,
    apiScope: data.notes?.apiScope ?? "",
    creatorName: data.profile?.nickname ?? data.notes?.items[0]?.authorName ?? "",
    creatorRedId: data.profile?.redId ?? ""
  };
}
function notesReason(data, page) {
  if (page.loginRequired) return { title: "\u9700\u8981\u767B\u5F55", message: "\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66\u3002", tone: "warning" };
  if (!isXhsCreatorNotesSurface(page)) return { title: "\u5F53\u524D\u9875\u7B7E\u4E0D\u652F\u6301", message: "\u5F53\u524D\u53EA\u5BF9\u63A5\u535A\u4E3B\u4E3B\u9875\u7684\u201C\u7B14\u8BB0\u201D\uFF0C\u4E0D\u8BFB\u53D6\u6536\u85CF\u6216\u70B9\u8D5E\u3002", tone: "warning" };
  if (data.notesAvailability === "read-failed") {
    return { title: "\u7B14\u8BB0\u6570\u636E\u8BFB\u53D6\u5931\u8D25", message: "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u7B14\u8BB0\u4FE1\u606F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u6253\u5F00\u4FA7\u680F\u3002", tone: "danger" };
  }
  if (data.notes?.items.some((item) => item.type === "unsupported")) {
    return { title: "\u5B58\u5728\u672A\u9A8C\u8BC1\u7684\u7B14\u8BB0\u7C7B\u578B", message: "\u5F53\u524D\u7ED3\u679C\u4E2D\u51FA\u73B0\u4E86\u65E2\u4E0D\u662F\u89C6\u9891\u4E5F\u4E0D\u662F\u56FE\u6587\u7684\u7B14\u8BB0\uFF0C\u672C\u6B21\u6682\u4E0D\u4E0B\u8F7D\u3002", tone: "warning" };
  }
  if (data.notesAvailability === "empty") return { title: "\u6682\u65E0\u516C\u5F00\u7B14\u8BB0", message: "\u8FD9\u4F4D\u535A\u4E3B\u6682\u65E0\u516C\u5F00\u7B14\u8BB0\u3002", tone: "neutral" };
  return null;
}
function buildXhsCreatorResult(input) {
  const { data, page } = input;
  const profileReady = data.profileAvailability === "ready" && Boolean(data.profile);
  const reason = notesReason(data, page);
  const notesReady = isXhsCreatorNotesSurface(page) && data.notesAvailability === "ready" && !reason && Boolean(data.notes?.items.length);
  const creatorRedId = data.profile?.redId.trim() ?? "";
  const profileResourceReady = profileReady && Boolean(creatorRedId);
  const notesResourceReady = notesReady && Boolean(creatorRedId);
  const limits = notesResourceReady ? xhsDownloadLimits(data.notes?.hasMore ?? null, data.notes?.items.length ?? 0) : [];
  const defaultLimit = limits.find((option) => option.limit >= 25)?.limit ?? limits.at(-1)?.limit ?? 25;
  const profileAction = {
    id: "download-xhs-creator-profile",
    type: "download",
    label: "\u4E0B\u8F7D",
    capability: XHS_CREATOR_DOWNLOAD_PROFILE_CAPABILITY,
    tooltip: profileResourceReady ? "\u4E0B\u8F7D\u535A\u4E3B\u4FE1\u606F Markdown \u548C\u5934\u50CF" : profileReady ? "\u5C1A\u672A\u8BFB\u53D6\u5230\u5C0F\u7EA2\u4E66\u53F7" : "\u5C1A\u672A\u8BFB\u53D6\u5230\u535A\u4E3B\u8D44\u6599",
    payload: data.profile ? { ...data.profile, pageInstanceId: data.pageInstanceId } : {},
    defaultState: profileResourceReady ? "ready" : "disabled",
    metadata: {
      cacheResourceKind: "xhs.creator.profile-markdown",
      cacheSourceIdentity: creatorRedId,
      cacheDateBucket: false,
      cacheResourceKey: XHS_CREATOR_PROFILE_RESOURCE_CACHE_KEY,
      referenceOutputFromCache: true,
      cacheLabel: "\u535A\u4E3B\u4FE1\u606F",
      readyTooltip: "\u70B9\u51FB\u4E0B\u8F7D\u535A\u4E3B\u4FE1\u606F",
      runningLabel: "\u751F\u6210\u4E2D",
      runningMessage: "\u6B63\u5728\u751F\u6210\u535A\u4E3B\u4FE1\u606F\u5E76\u4E0B\u8F7D\u5934\u50CF",
      initialProgress: XHS_DOWNLOAD_INITIAL_PROGRESS,
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u535A\u4E3B\u4FE1\u606F\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8"
    }
  };
  const notesAction = {
    id: "download-xhs-creator-notes",
    type: "download",
    label: "\u4E0B\u8F7D",
    capability: XHS_CREATOR_DOWNLOAD_NOTES_CAPABILITY,
    tooltip: notesResourceReady ? "\u4E0B\u8F7D\u7B14\u8BB0\u6587\u4EF6\u5E76\u751F\u6210 CSV" : notesReady && !creatorRedId ? "\u5C1A\u672A\u8BFB\u53D6\u5230\u5C0F\u7EA2\u4E66\u53F7" : reason?.message ?? "\u7B14\u8BB0\u5C1A\u672A\u5C31\u7EEA",
    payload: notesPayload(data, defaultLimit),
    options: notesResourceReady && limits.length > 1 ? limits.map((option) => ({
      id: `download-${option.limit}`,
      label: option.label,
      payload: notesPayload(data, option.limit)
    })) : void 0,
    defaultState: notesResourceReady ? "ready" : "disabled",
    metadata: {
      cacheResourceKind: "xhs.creator.notes",
      cacheSourceIdentity: creatorRedId,
      cacheResourceKey: XHS_CREATOR_NOTES_RESOURCE_CACHE_KEY,
      referenceOutputFromCache: true,
      cacheLabel: "\u7B14\u8BB0\u4FE1\u606F",
      readyTooltip: "\u70B9\u51FB\u4E0B\u8F7D\u7B14\u8BB0\u4FE1\u606F",
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u7B14\u8BB0\u5E76\u4E0B\u8F7D\u6587\u4EF6",
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u7B14\u8BB0\u6587\u4EF6\u548C\u6C47\u603B\u8868\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8\u6C47\u603B\u8868",
      initialProgress: XHS_DOWNLOAD_INITIAL_PROGRESS,
      cancelCapability: XHS_CREATOR_CANCEL_NOTES_CAPABILITY,
      cancelActionId: "cancel-xhs-creator-notes-download",
      silentCancelErrorCodes: "ACTION_CANCELLED",
      silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
    }
  };
  const resources = [
    {
      id: "xhs-creator:profile",
      title: "\u535A\u4E3B\u4FE1\u606F",
      type: "document",
      previewable: true,
      actions: [profileAction],
      metadata: { doneAction: "preview", cardActionId: profileAction.id }
    },
    {
      id: "xhs-creator:notes",
      title: "\u7B14\u8BB0\u4FE1\u606F",
      type: "data-table",
      previewable: true,
      actions: [notesAction],
      metadata: {
        count: data.notes?.items.length ?? 0,
        doneAction: "preview",
        cardActionId: notesAction.id
      }
    }
  ];
  const visibleResources = page.loginRequired ? [] : resources;
  const sections = visibleResources.length ? [{ kind: "resources", id: "xhs-creator-resources", title: "\u4E0B\u8F7D", resourceIds: visibleResources.map((item) => item.id) }] : [];
  if (data.profileAvailability === "read-failed") {
    sections.unshift({
      kind: "status",
      id: "xhs-creator-profile-status",
      title: "\u535A\u4E3B\u4FE1\u606F\u8BFB\u53D6\u5931\u8D25",
      message: "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u535A\u4E3B\u8D44\u6599\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u6253\u5F00\u4FA7\u680F\u3002",
      tone: "danger"
    });
  }
  if (reason) sections.push({ kind: "status", id: "xhs-creator-notes-status", ...reason });
  const profile = data.profile;
  const confirmedShortNotesTotal = notesReady && data.notes?.hasMore === false && data.notes.items.length < 100 ? data.notes.items.length : null;
  const profileSummary = profile ? [
    profile.tags.length ? `\u6807\u7B7E\uFF1A${profile.tags.join("\u3001")}` : "",
    profile.followingCount ? `\u5173\u6CE8\uFF1A${formattedCount(profile.followingCount)}` : "",
    profile.followerCount ? `\u7C89\u4E1D\uFF1A${formattedCount(profile.followerCount)}` : "",
    profile.engagementCount ? `\u83B7\u8D5E\u548C\u6536\u85CF\uFF1A${formattedCount(profile.engagementCount)}` : ""
  ].filter(Boolean).join("\n") : "";
  const entityKey = `xhs-creator:${data.userId}`;
  const viewModel = {
    schemaVersion: 1,
    contentState: !page.loginRequired && isXhsCreatorNotesSurface(page) && data.profileAvailability === "pending" && data.notesAvailability === "pending" ? "loading" : "ready",
    site: "xhs",
    platform: "xhs",
    module: "xhs-creator-profile",
    pageType: "creator",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: profile?.nickname || data.userId,
      sourceUrl: `https://www.xiaohongshu.com/user/profile/${data.userId}`,
      sourceTitle: input.title,
      entityType: "creator",
      entityId: data.userId
    },
    scope: {
      entityKey,
      datasetKey: `${data.pageInstanceId}|${data.notes?.apiScope ?? "pending"}`,
      pageKey: data.pageInstanceId,
      ...creatorRedId ? { cacheKey: `xhs:creator:red-id:${creatorRedId}` } : {}
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "replace-resources",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: page.loginRequired ? { composerEnabled: false, composerDisabledReason: "\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66\u3002" } : { composerEnabled: true },
    resources: visibleResources,
    card: {
      title: "\u5C0F\u7EA2\u4E66\u535A\u4E3B",
      info: {
        title: profile ? void 0 : data.profileAvailability === "read-failed" ? "\u535A\u4E3B\u4FE1\u606F\u8BFB\u53D6\u5931\u8D25" : "\u6B63\u5728\u8BFB\u53D6\u535A\u4E3B\u4FE1\u606F",
        shop: profile ? {
          name: profile.nickname || data.userId,
          image: profile.avatarUrl ? { url: profile.avatarUrl, alt: `${profile.nickname || "\u535A\u4E3B"}\u5934\u50CF` } : void 0,
          meta: [
            { id: "platform", label: "\u5E73\u53F0", value: "\u5C0F\u7EA2\u4E66" },
            profile.redId ? { id: "shop-id", label: "\u5C0F\u7EA2\u4E66\u53F7", value: profile.redId, copyable: true } : null
          ].filter((item) => Boolean(item)),
          followers: profile.followerCount ? formattedCount(profile.followerCount) : "\u2014"
        } : void 0
      },
      sections
    },
    suggestions: [
      ...!page.loginRequired && profileResourceReady ? [{
        id: "analyze-xhs-creator-positioning",
        label: "\u5206\u6790\u535A\u4E3B\u5B9A\u4F4D",
        prompt: "\u8BF7\u7ED3\u5408\u5F53\u524D\u535A\u4E3B\u8D44\u6599\uFF0C\u5206\u6790\u8FD9\u4E2A\u8D26\u53F7\u7684\u5185\u5BB9\u5B9A\u4F4D\u3001\u53D7\u4F17\u7279\u5F81\u548C\u8D26\u53F7\u7279\u70B9\u3002 @\u535A\u4E3B\u4FE1\u606F",
        requiredResources: [{ resourceId: "xhs-creator:profile" }]
      }] : [],
      ...!page.loginRequired && profileResourceReady && notesResourceReady ? [{
        id: "analyze-xhs-creator-notes",
        label: "\u5206\u6790\u7B14\u8BB0\u5185\u5BB9\u7279\u70B9",
        prompt: "\u8BF7\u7ED3\u5408\u5F53\u524D\u535A\u4E3B\u8D44\u6599\u548C\u7B14\u8BB0\u4FE1\u606F\uFF0C\u5206\u6790\u8FD9\u4E2A\u535A\u4E3B\u5728\u9009\u9898\u3001\u6587\u6848\u3001\u5185\u5BB9\u5F62\u5F0F\u548C\u4E92\u52A8\u8868\u73B0\u4E0A\u7684\u4E3B\u8981\u7279\u70B9\u3002 @\u535A\u4E3B\u4FE1\u606F @\u7B14\u8BB0\u4FE1\u606F",
        requiredResources: [
          { resourceId: "xhs-creator:profile" },
          { resourceId: "xhs-creator:notes" }
        ]
      }] : []
    ],
    references: [
      ...!page.loginRequired && profileResourceReady ? [{
        token: "\u535A\u4E3B\u4FE1\u606F",
        label: "\u535A\u4E3B\u4FE1\u606F",
        resourceId: "xhs-creator:profile",
        description: "\u5F15\u7528\u5F53\u524D\u535A\u4E3B\u8D44\u6599 Markdown\uFF1B\u672A\u4E0B\u8F7D\u65F6\u81EA\u52A8\u751F\u6210"
      }] : [],
      ...!page.loginRequired && notesResourceReady ? [{
        token: "\u7B14\u8BB0\u4FE1\u606F",
        label: "\u7B14\u8BB0\u4FE1\u606F",
        resourceId: "xhs-creator:notes",
        description: "\u5F15\u7528\u5F53\u524D\u535A\u4E3B\u7684\u516C\u5F00\u7B14\u8BB0\uFF1B\u672A\u4E0B\u8F7D\u65F6\u6309\u9ED8\u8BA4 25 \u6761\u4E0B\u8F7D"
      }] : []
    ],
    message: [
      "**\u5C0F\u7EA2\u4E66\u535A\u4E3B**",
      profile?.nickname ? `\u5DF2\u8BFB\u53D6\u535A\u4E3B\u300C${profile.nickname}\u300D\u3002` : data.profileAvailability === "read-failed" ? "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u535A\u4E3B\u8D44\u6599\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u6253\u5F00\u4FA7\u680F\u3002" : "\u6B63\u5728\u8BFB\u53D6\u535A\u4E3B\u8D44\u6599\u3002",
      profileSummary,
      confirmedShortNotesTotal == null ? notesReady ? "" : reason?.message ?? "" : `\u5171 ${confirmedShortNotesTotal} \u6761\u516C\u5F00\u7B14\u8BB0\u3002`
    ].filter(Boolean).join("\n\n")
  };
  return { data, viewModel };
}

// packages/xhs/xhs/creator-profile/passive-observation.ts
var XHS_CREATOR_PROFILE_OBSERVATION = {
  id: "xhs-creator-profile",
  mode: "network-response",
  lifecycle: "page",
  request: { urlIncludes: ["/api/sns/web/v1/user/otherinfo"] },
  captureBody: true
};
var XHS_CREATOR_NOTES_OBSERVATION = {
  id: "xhs-creator-notes",
  mode: "network-response",
  lifecycle: "page",
  request: { urlIncludes: ["/api/sns/web/v1/user_posted"] },
  captureBody: true
};
var XHS_CREATOR_PAGE_STATE_OBSERVATION = {
  id: "xhs-creator-page-state",
  mode: "poll",
  lifecycle: "sidepanel",
  intervalMs: 1e3,
  runImmediately: true
};
var xhsCreatorObservations = [
  XHS_CREATOR_PROFILE_OBSERVATION,
  XHS_CREATOR_NOTES_OBSERVATION,
  XHS_CREATOR_PAGE_STATE_OBSERVATION
];
function record7(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function parseBody(bodyText, base64Encoded) {
  const source = base64Encoded ? import_node_buffer2.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
  try {
    return record7(JSON.parse(source));
  } catch {
    return null;
  }
}
function responseSucceeded2(body) {
  const result = record7(body.result);
  return body.success !== false && (body.code == null || Number(body.code) === 0) && (result?.code == null || Number(result.code) === 0);
}
function readableSuccessfulResponse(bodyText, base64Encoded) {
  const body = parseBody(bodyText, base64Encoded);
  return Boolean(body && responseSucceeded2(body));
}
function requestUserId(request) {
  return request.searchParams.get("user_id")?.trim() || request.searchParams.get("userId")?.trim() || request.searchParams.get("target_user_id")?.trim() || request.searchParams.get("targetUserId")?.trim() || "";
}
function requestCursor(request) {
  return request.searchParams.get("cursor")?.trim() ?? "";
}
function extractXhsCreatorProfileResponse(input) {
  const body = parseBody(input.bodyText, input.base64Encoded);
  if (!body || !responseSucceeded2(body)) return null;
  let request;
  try {
    request = new URL(input.requestUrl);
  } catch {
    return null;
  }
  const userId = requestUserId(request);
  if (!userId || userId !== input.expectedUserId) return null;
  return normalizeXhsCreatorProfile(body, userId);
}
function extractXhsCreatorNotesResponse(input) {
  const body = parseBody(input.bodyText, input.base64Encoded);
  if (!body || !responseSucceeded2(body)) return null;
  let request;
  try {
    request = new URL(input.requestUrl);
  } catch {
    return null;
  }
  const userId = requestUserId(request);
  if (!userId || userId !== input.expectedUserId) return null;
  const page = parseXhsCreatorNotesPage(body, requestCursor(request));
  return page ? { userId, page } : null;
}
function notesAvailability(notes) {
  if (!notes) return "pending";
  if (notes.items.length > 0) return "ready";
  return notes.hasMore === false ? "empty" : "pending";
}
function mergeNotes(current, incoming, userId, pageInstanceId) {
  const sameDataset = current?.userId === userId && current.apiScope === "notes";
  if (incoming.cursor && !sameDataset) return null;
  if (incoming.cursor) {
    const previousPage = current?.pages.find((page) => page.nextCursor === incoming.cursor);
    if (!previousPage || previousPage.hasMore !== true) return null;
  }
  const pages = incoming.cursor ? [...(current?.pages ?? []).filter((page) => page.cursor !== incoming.cursor), incoming] : [incoming];
  const resolved = resolveXhsCreatorNotesPages(pages);
  return {
    userId,
    pageInstanceId,
    apiScope: "notes",
    items: resolved.items,
    hasMore: resolved.hasMore,
    pages
  };
}
function baseData2(page) {
  return {
    userId: page.userId,
    pageInstanceId: page.pageInstanceId,
    profileAvailability: "pending",
    notesAvailability: "pending"
  };
}
function resultFor2(context, data, page) {
  return buildXhsCreatorResult({ data, page, url: context.url, title: context.title });
}
function seedXhsCreatorData(context, page) {
  const previous = readXhsCreatorState(context.tabId, page.pageInstanceId);
  const observedProfile = normalizeXhsCreatorProfile(page.rawProfile, page.userId);
  const headPage = isXhsCreatorNotesSurface(page) ? parseXhsCreatorNotesPage(page.rawNotes, "") : null;
  const observedNotes = headPage ? mergeNotes(void 0, headPage, page.userId, page.pageInstanceId) : null;
  const profile = observedProfile ?? previous?.profile;
  const notes = previous?.notes ?? observedNotes;
  return writeXhsCreatorState(context.tabId, page.pageInstanceId, {
    ...baseData2(page),
    profile: profile ?? void 0,
    profileAvailability: observedProfile ? "ready" : profile ? previous?.profileAvailability ?? "ready" : page.stateParseFailed ? "read-failed" : previous?.profileAvailability ?? "pending",
    notes: notes ?? void 0,
    notesAvailability: previous?.notes ? previous.notesAvailability : observedNotes ? notesAvailability(observedNotes) : page.stateParseFailed ? "read-failed" : previous?.notesAvailability ?? "pending"
  });
}
async function currentPage3(context) {
  await context.sleep(200);
  return context.eval(XHS_CREATOR_PROBE_JS).catch(() => null);
}
function requestBelongsToPage(requestUrl, page) {
  try {
    return requestUserId(new URL(requestUrl)) === page.userId;
  } catch {
    return false;
  }
}
async function observePageState2(context) {
  const page = await currentPage3(context);
  if (!page?.userId) return null;
  if (page.loginRequired) {
    deleteXhsCreatorState(context.tabId, page.pageInstanceId);
    return resultFor2(context, writeXhsCreatorState(context.tabId, page.pageInstanceId, baseData2(page)), page);
  }
  let data = seedXhsCreatorData(context, page);
  if (!isXhsCreatorNotesSurface(page) && data.notes) {
    data = writeXhsCreatorState(context.tabId, page.pageInstanceId, {
      ...data,
      notes: void 0,
      notesAvailability: "pending"
    }, { replaceNotes: true });
  }
  return resultFor2(context, data, page);
}
async function observeXhsCreator(context) {
  if (context.event.mode === "poll") {
    return context.observation.id === XHS_CREATOR_PAGE_STATE_OBSERVATION.id ? observePageState2(context) : null;
  }
  if (context.event.mode !== "network-response") return null;
  const page = await currentPage3(context);
  if (!page?.userId || page.loginRequired) return null;
  if (!requestBelongsToPage(context.event.request.url, page)) return null;
  const previous = readXhsCreatorState(context.tabId, page.pageInstanceId) ?? seedXhsCreatorData(context, page);
  if (context.observation.id === XHS_CREATOR_PROFILE_OBSERVATION.id) {
    const profile = extractXhsCreatorProfileResponse({
      expectedUserId: page.userId,
      requestUrl: context.event.request.url,
      bodyText: context.event.bodyText,
      base64Encoded: context.event.base64Encoded
    });
    if (!profile) {
      if (!readableSuccessfulResponse(context.event.bodyText, context.event.base64Encoded)) return null;
      const next3 = writeXhsCreatorState(context.tabId, page.pageInstanceId, {
        ...previous,
        profile: void 0,
        profileAvailability: "read-failed"
      }, { replaceProfile: true });
      return resultFor2(context, next3, page);
    }
    const next2 = writeXhsCreatorState(context.tabId, page.pageInstanceId, {
      ...previous,
      profile,
      profileAvailability: "ready"
    });
    return resultFor2(context, next2, page);
  }
  if (context.observation.id !== XHS_CREATOR_NOTES_OBSERVATION.id || !isXhsCreatorNotesSurface(page)) return null;
  const parsed = extractXhsCreatorNotesResponse({
    expectedUserId: page.userId,
    requestUrl: context.event.request.url,
    bodyText: context.event.bodyText,
    base64Encoded: context.event.base64Encoded
  });
  if (!parsed) {
    if (!readableSuccessfulResponse(context.event.bodyText, context.event.base64Encoded)) return null;
    const next2 = writeXhsCreatorState(context.tabId, page.pageInstanceId, {
      ...previous,
      notes: void 0,
      notesAvailability: "read-failed"
    }, { replaceNotes: true });
    return resultFor2(context, next2, page);
  }
  const notes = mergeNotes(previous.notes, parsed.page, page.userId, page.pageInstanceId);
  if (!notes) return null;
  const next = writeXhsCreatorState(context.tabId, page.pageInstanceId, {
    ...previous,
    notes,
    notesAvailability: notesAvailability(notes)
  });
  return resultFor2(context, next, page);
}

// packages/xhs/xhs/creator-profile/index.ts
var xhsCreatorProfilePage = {
  id: "builtin:xhs-creator-profile",
  match: matchXhsCreatorProfile,
  observations: () => xhsCreatorObservations,
  observe: observeXhsCreator,
  automationActions: {
    [XHS_CREATOR_DOWNLOAD_PROFILE_CAPABILITY]: prepareXhsResourceAutomation(XHS_CREATOR_DOWNLOAD_PROFILE_CAPABILITY, () => xhsCreatorProfilePage),
    [XHS_CREATOR_DOWNLOAD_NOTES_CAPABILITY]: prepareXhsResourceAutomation(XHS_CREATOR_DOWNLOAD_NOTES_CAPABILITY, () => xhsCreatorProfilePage, true)
  },
  actions: {
    [XHS_CREATOR_DOWNLOAD_PROFILE_CAPABILITY]: runXhsCreatorAction,
    [XHS_CREATOR_DOWNLOAD_NOTES_CAPABILITY]: runXhsCreatorAction,
    [XHS_CREATOR_CANCEL_NOTES_CAPABILITY]: runXhsCreatorAction
  },
  async extract(context) {
    let page = await context.eval(XHS_CREATOR_PROBE_JS).catch(() => null);
    if (!page?.userId) return null;
    if (page.loginRequired) deleteXhsCreatorState(context.tabId, page.pageInstanceId);
    await context.sleep(300);
    const refreshedPage = await context.eval(XHS_CREATOR_PROBE_JS).catch(() => null);
    if (refreshedPage?.userId) {
      if (refreshedPage.userId !== page.userId || refreshedPage.pageInstanceId !== page.pageInstanceId) return null;
      page = refreshedPage;
    }
    if (!page.loginRequired && !normalizeXhsCreatorProfile(page.rawProfile, page.userId)) {
      const rawProfile = await context.eval(XHS_CREATOR_PROFILE_FETCH_JS).catch(() => void 0);
      if (normalizeXhsCreatorProfile(rawProfile, page.userId)) page = { ...page, rawProfile };
    }
    const data = seedXhsCreatorData(context, page);
    return buildXhsCreatorResult({ data, page, url: context.url, title: context.title });
  }
};

// packages/xhs/xhs/current-note/action-handler.ts
var import_plugins2 = require("@dabi/plugins");

// packages/xhs/xhs/current-note/actions.ts
var XHS_CURRENT_NOTE_PREPARE_CAPABILITY = "xhs.currentNote.prepareAnalysis";
var XHS_CURRENT_NOTE_CANCEL_CAPABILITY = "xhs.currentNote.cancelPrepareAnalysis";
var XHS_CURRENT_NOTE_RESOURCE_CACHE_KEY = "note";
var XHS_CURRENT_NOTE_INITIAL_PROGRESS = 8;
var XHS_CURRENT_NOTE_PREPARE_COMMENTS_CAPABILITY = "xhs.currentNote.prepareComments";
var XHS_CURRENT_NOTE_CANCEL_COMMENTS_CAPABILITY = "xhs.currentNote.cancelPrepareComments";
var XHS_CURRENT_NOTE_COMMENTS_RESOURCE_CACHE_KEY = "comments";
var XHS_CURRENT_NOTE_COMMENTS_INITIAL_PROGRESS = 8;
var XHS_CURRENT_NOTE_AUTO_LOAD_COMMENT_LIMIT = 200;

// packages/xhs/xhs/current-note/model.ts
function record8(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text5(value) {
  return typeof value === "string" ? value.trim() : "";
}
function number2(value) {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function httpsUrl3(value) {
  const url = text5(value);
  return /^https?:\/\//iu.test(url) ? url.replace(/^http:/iu, "https:") : "";
}
function uniqueTexts2(values) {
  const seen = /* @__PURE__ */ new Set();
  return values.filter((value) => {
    const normalized = value.trim();
    if (!normalized || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
}
function contentType(rawType, videoUrl, images, imageCount) {
  if (rawType === "video") {
    return videoUrl ? { type: "video", reason: "" } : { type: "unsupported", reason: "\u5F53\u524D\u89C6\u9891\u6CA1\u6709\u53EF\u7528\u7684\u975E\u6C34\u5370\u5A92\u4F53\u6D41\u3002" };
  }
  if (rawType !== "normal" && rawType !== "image" && rawType !== "note") {
    return { type: "unsupported", reason: "\u5F53\u524D\u7B14\u8BB0\u7C7B\u578B\u5C1A\u672A\u9A8C\u8BC1\u3002" };
  }
  if (!imageCount || images.length !== imageCount) {
    return { type: "unsupported", reason: "\u5F53\u524D\u56FE\u6587\u7684\u9759\u6001\u56FE\u7247\u7ED3\u6784\u4E0D\u5B8C\u6574\u3002" };
  }
  const liveImages = images.filter((image) => image.livePhoto);
  if (liveImages.some((image) => !image.liveVideoUrl)) {
    return { type: "unsupported", reason: "\u5F53\u524D\u5B9E\u51B5\u7167\u7247\u7F3A\u5C11\u53EF\u7528\u7684\u52A8\u6001\u7247\u6BB5\u3002" };
  }
  if (!liveImages.length) return { type: "image", reason: "" };
  return liveImages.length === images.length ? { type: "live-photo", reason: "" } : { type: "mixed-image-live-photo", reason: "" };
}
function normalizeXhsCurrentNote(value, expectedNoteId, sourceUrl) {
  const raw = record8(value);
  const noteId = (text5(raw?.noteId) || text5(raw?.note_id)).toLowerCase();
  if (!raw || noteId !== expectedNoteId.toLowerCase()) return null;
  const rawImages = Array.isArray(raw.imageList) ? raw.imageList : Array.isArray(raw.image_list) ? raw.image_list : [];
  const images = rawImages.map((image, index) => {
    const normalized = normalizeXhsNoteImage(image);
    return normalized ? { ...normalized, index } : null;
  }).filter((image) => Boolean(image));
  const video = record8(raw.video);
  const media = record8(video?.media);
  const mediaVideo = record8(media?.video);
  const videoUrl = selectXhsVideoUrl(media?.stream, { allowWatermarkedFallback: true });
  const resolvedType = contentType(text5(raw.type), videoUrl, images, rawImages.length);
  const user = record8(raw.user);
  const interact = record8(raw.interactInfo) ?? record8(raw.interact_info);
  const tags = uniqueTexts2((Array.isArray(raw.tagList) ? raw.tagList : Array.isArray(raw.tag_list) ? raw.tag_list : []).map((item) => text5(record8(item)?.name).replace(/^#+\s*/u, "")));
  const cover = normalizeXhsNoteImage(raw.cover);
  return {
    noteId,
    contentType: resolvedType.type,
    unsupportedReason: resolvedType.reason,
    title: text5(raw.title),
    description: text5(raw.desc) || text5(raw.description),
    authorId: text5(user?.userId) || text5(user?.user_id),
    authorName: text5(user?.nickname) || text5(user?.nickName) || text5(user?.nick_name),
    avatarUrl: httpsUrl3(user?.avatar) || httpsUrl3(user?.image),
    createTimeMs: number2(raw.time),
    lastUpdateTimeMs: number2(raw.lastUpdateTime ?? raw.last_update_time),
    ipLocation: text5(raw.ipLocation) || text5(raw.ip_location),
    likedCount: number2(interact?.likedCount ?? interact?.liked_count),
    commentCount: number2(interact?.commentCount ?? interact?.comment_count),
    collectedCount: number2(interact?.collectedCount ?? interact?.collected_count),
    shareCount: number2(interact?.shareCount ?? interact?.share_count),
    tags,
    coverUrl: images[0]?.urls[0] || cover?.urls[0] || "",
    durationSeconds: number2(video?.duration) ?? number2(media?.duration) ?? number2(mediaVideo?.duration),
    videoUrl,
    images,
    sourceUrl
  };
}
function stateKey3(tabId, pageInstanceId, noteId) {
  return `${tabId == null ? "page" : `tab:${tabId}`}:${pageInstanceId}:${noteId}`;
}
var stateByPage3 = /* @__PURE__ */ new Map();
var currentStateKeyByTab3 = /* @__PURE__ */ new Map();
function readXhsCurrentNoteState(tabId, pageInstanceId, noteId) {
  return stateByPage3.get(stateKey3(tabId, pageInstanceId, noteId)) ?? null;
}
function writeXhsCurrentNoteState(tabId, data) {
  const key = stateKey3(tabId, data.pageInstanceId, data.noteId);
  if (tabId != null) {
    const previous = currentStateKeyByTab3.get(tabId);
    if (previous && previous !== key) stateByPage3.delete(previous);
    currentStateKeyByTab3.set(tabId, key);
  }
  stateByPage3.set(key, data);
  return data;
}

// packages/xhs/xhs/current-note/detail.ts
function record9(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function buildXhsCurrentNoteReadJs(noteUrl, noteId, allowFetch = true) {
  return String.raw`(async () => {
    const expectedId = ${JSON.stringify(noteId)};
    const routeId = new URL(location.href).pathname.match(/^\/(?:explore|red_video)\/([0-9a-f]{24})\/?$/i)?.[1]?.toLowerCase();
    if (routeId !== expectedId) return { ok: false, error: 'NOTE_IDENTITY_MISMATCH' };
    const state = document.getElementById('app')?.__vue_app__?.config?.globalProperties?.$pinia?.state?.value?.note;
    const note = state?.noteDetailMap?.[expectedId]?.note;
    if (state?.currentNoteId === expectedId && note?.noteId === expectedId && typeof note.type === 'string') {
      return { ok: true, note: JSON.parse(JSON.stringify(note)) };
    }
    ${allowFetch ? `return await ${buildXhsNoteDetailFetchJs(noteUrl, noteId)};` : "return { ok: false, error: 'NOTE_STATE_NOT_READY' };"}
  })()`;
}
function parseXhsCurrentNoteFetchResult(value, noteId, sourceUrl) {
  const raw = record9(value);
  if (raw?.ok !== true) {
    const error = typeof raw?.error === "string" && raw.error.trim() ? raw.error.trim() : "NOTE_REQUEST_FAILED";
    return { ok: false, code: error };
  }
  const detail = normalizeXhsCurrentNote(raw.note, noteId, sourceUrl);
  return detail ? { ok: true, detail } : { ok: false, code: "NOTE_IDENTITY_MISMATCH" };
}

// packages/xhs/xhs/current-note/action-handler.ts
var activeDownloadsByTab2 = /* @__PURE__ */ new Map();
function record10(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString2(value) {
  return typeof value === "string" ? value.trim() : "";
}
function parsePayload(value) {
  const raw = record10(value);
  const noteId = cleanString2(raw?.noteId).toLowerCase();
  const pageInstanceId = cleanString2(raw?.pageInstanceId);
  const authorId = cleanString2(raw?.authorId);
  const type = cleanString2(raw?.contentType);
  if (!raw || !/^[0-9a-f]{24}$/u.test(noteId) || !pageInstanceId) return null;
  if (!["video", "image", "live-photo", "mixed-image-live-photo"].includes(type)) return null;
  return { noteId, pageInstanceId, contentType: type, authorId };
}
function truncateName(value, maxCharacters, maxBytes) {
  const encoder = new TextEncoder();
  let output = "";
  let bytes = 0;
  let characters = 0;
  for (const character of value) {
    const characterBytes = encoder.encode(character).byteLength;
    if (characters >= maxCharacters || bytes + characterBytes > maxBytes) break;
    output += character;
    bytes += characterBytes;
    characters += 1;
  }
  return output;
}
function formattedName(value) {
  return value.normalize("NFKC").replace(/\p{Cc}+/gu, " ").replace(/[^\p{L}\p{N}\s_#@&+=%,.!()[\]{}，。！、（）【】·'-]+/gu, " ").replace(/\s+/gu, " ").replace(/^[\s.]+|[\s.]+$/gu, "");
}
function safeName2(value, fallback) {
  return truncateName(formattedName(value) || formattedName(fallback), 64, 120);
}
function fileStem2(value, fallback) {
  const clean = (input) => {
    const firstLine = input.split(/\r?\n/u)[0] ?? "";
    const truncated = truncateName(formattedName(firstLine), 100, 180).replace(/[\s.]+$/gu, "");
    if (/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/iu.test(truncated)) return `_${truncated}`;
    return truncated;
  };
  return clean(value) || clean(fallback) || "\u7B14\u8BB0";
}
function fileNameFromPath2(value) {
  return value.split(/[\\/]/u).filter(Boolean).pop() ?? value;
}
function parentDirectory2(value) {
  const normalized = value.replace(/[\\/]+$/u, "");
  const separator = Math.max(normalized.lastIndexOf("/"), normalized.lastIndexOf("\\"));
  return separator > 0 ? normalized.slice(0, separator) : "";
}
function markdownPath(value, directory = "") {
  const relative = [directory, fileNameFromPath2(value)].filter(Boolean).join("/");
  return `./${encodeURI(relative).replace(/\(/gu, "%28").replace(/\)/gu, "%29")}`;
}
function markdownCodeSpan2(value) {
  const longestFence = Math.max(0, ...Array.from(value.matchAll(/`+/gu), (match) => match[0].length));
  const fence = "`".repeat(longestFence + 1);
  const content = value.startsWith("`") || value.endsWith("`") ? ` ${value} ` : value;
  return `${fence}${content}${fence}`;
}
function infoValue2(value) {
  return value == null || value === "" ? "\u2014" : String(value);
}
function formatTime2(milliseconds) {
  return milliseconds == null ? "\u2014" : new Date(milliseconds).toLocaleString("zh-CN", { hour12: false });
}
function normalizedIpLocation2(value) {
  return value.replace(/^IP\s*属地\s*[:：]\s*/u, "").trim();
}
function contentLabel(type) {
  if (type === "video") return "\u89C6\u9891";
  if (type === "image") return "\u56FE\u6587";
  if (type === "live-photo") return "\u5B9E\u51B5\u7167\u7247";
  if (type === "mixed-image-live-photo") return "\u56FE\u6587\u4E0E\u5B9E\u51B5\u6DF7\u5408";
  return "\u672A\u652F\u6301";
}
function titleFor(detail) {
  return detail.title || detail.description.split(/\r?\n/u).map((line) => line.trim()).find(Boolean) || `\u7B14\u8BB0 ${detail.noteId}`;
}
function throwIfCancelled2(signal) {
  if (!signal.aborted) return;
  const error = new Error("\u52A8\u4F5C\u5DF2\u53D6\u6D88");
  error.errorCode = "ACTION_CANCELLED";
  throw error;
}
function waitForDownload2(ms, signal) {
  throwIfCancelled2(signal);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      try {
        throwIfCancelled2(signal);
      } catch (error) {
        reject(error);
      }
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
function rethrowLifecycleError(error) {
  const errorCode = cleanString2(record10(error)?.errorCode);
  if (["ACTION_TARGET_DESTROYED", "ACTION_REQUESTER_DESTROYED", "ACTION_TARGET_MISMATCH", "ACTION_CANCELLED"].includes(errorCode)) {
    throw error;
  }
}
async function currentPage4() {
  return (0, import_plugins2.evalPage)(XHS_CURRENT_NOTE_PROBE_JS).then((value) => value).catch(() => null);
}
async function validateCurrentPage2(payload) {
  const page = await currentPage4();
  if (!page?.noteId || !page.pageInstanceId || !page.surface) {
    return { ok: false, errorCode: "CURRENT_NOTE_NOT_READY", message: "\u65E0\u6CD5\u786E\u8BA4\u5F53\u524D\u5C0F\u7EA2\u4E66\u7B14\u8BB0\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u70B9\u51FB" };
  }
  if (page.loginRequired) return { ok: false, errorCode: "LOGIN_REQUIRED", message: "\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66" };
  if (page.unavailable) return { ok: false, errorCode: "CURRENT_NOTE_UNAVAILABLE", message: "\u5F53\u524D\u7B14\u8BB0\u5DF2\u7ECF\u4E0D\u53EF\u8BBF\u95EE" };
  if (page.noteId !== payload.noteId || page.pageInstanceId !== payload.pageInstanceId) {
    return { ok: false, errorCode: "CURRENT_NOTE_CHANGED", message: "\u9875\u9762\u5DF2\u7ECF\u5237\u65B0\u6216\u5207\u6362\u5230\u53E6\u4E00\u7BC7\u7B14\u8BB0\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" };
  }
  return { ok: true, page };
}
async function readCurrentDetail(context, payload) {
  const route = xhsCurrentNoteRoute(context.url);
  if (!route || route.noteId !== payload.noteId) {
    return { ok: false, errorCode: "CURRENT_NOTE_CHANGED", message: "\u5F53\u524D URL \u5DF2\u7ECF\u4E0D\u662F\u539F\u6765\u7684\u5C0F\u7EA2\u4E66\u7B14\u8BB0" };
  }
  const raw = await (0, import_plugins2.evalPage)(buildXhsCurrentNoteReadJs(context.url, payload.noteId)).catch(() => null);
  const parsed = parseXhsCurrentNoteFetchResult(raw, payload.noteId, context.url);
  if (!parsed.ok && parsed.code === "NOTE_VERIFICATION_REQUIRED") {
    return { ok: false, errorCode: "VERIFICATION_REQUIRED", message: "\u5C0F\u7EA2\u4E66\u9700\u8981\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u5C0F\u7EA2\u4E66\u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\u540E\u91CD\u65B0\u4E0B\u8F7D" };
  }
  if (!parsed.ok) return { ok: false, errorCode: "CURRENT_NOTE_READ_FAILED", message: "\u5F53\u524D\u7B14\u8BB0\u8BE6\u60C5\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" };
  if (parsed.detail.contentType === "unsupported") {
    return {
      ok: false,
      errorCode: "CURRENT_NOTE_UNSUPPORTED",
      message: parsed.detail.unsupportedReason || "\u5F53\u524D\u7B14\u8BB0\u7C7B\u578B\u6682\u4E0D\u652F\u6301"
    };
  }
  if (parsed.detail.contentType !== payload.contentType) {
    return { ok: false, errorCode: "CURRENT_NOTE_CHANGED", message: "\u5F53\u524D\u7B14\u8BB0\u7C7B\u578B\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" };
  }
  if (payload.authorId && payload.authorId !== parsed.detail.authorId) {
    return { ok: false, errorCode: "CURRENT_NOTE_CHANGED", message: "\u5F53\u524D\u7B14\u8BB0\u4F5C\u8005\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" };
  }
  return { ok: true, detail: parsed.detail };
}
async function saveStaticImage(detail, image, path, signal) {
  const fileName = `\u56FE\u7247_${String(image.index + 1).padStart(2, "0")}`;
  const title = `${titleFor(detail)} \u56FE\u7247 ${image.index + 1}`;
  for (const url of image.urls) {
    throwIfCancelled2(signal);
    try {
      const result = await (0, import_plugins2.saveImages)({ mode: "files", path, items: [{ url, fileName, title }] });
      const saved = result.saved[0];
      if (saved?.path) return { kind: "image", index: image.index, path: saved.path, fileId: saved.fileId };
    } catch (error) {
      rethrowLifecycleError(error);
    }
  }
  if (image.urls[0]) {
    await waitForDownload2(300, signal);
    try {
      const result = await (0, import_plugins2.saveImages)({ mode: "files", path, items: [{ url: image.urls[0], fileName, title }] });
      const saved = result.saved[0];
      if (saved?.path) return { kind: "image", index: image.index, path: saved.path, fileId: saved.fileId };
    } catch (error) {
      rethrowLifecycleError(error);
    }
  }
  return null;
}
async function saveVideoAsset(input) {
  throwIfCancelled2(input.signal);
  try {
    const result = await (0, import_plugins2.saveVideos)({
      id: `xhs-current-note-${input.detail.noteId}-${input.kind}-${input.index}`,
      path: input.path,
      items: [{
        url: input.url,
        kind: "mp4",
        title: input.kind === "video" ? titleFor(input.detail) : `${titleFor(input.detail)} \u5B9E\u51B5 ${input.index + 1}`,
        cover: input.detail.coverUrl,
        filename: input.fileName,
        ...input.resourceCacheKey ? { resourceCacheKey: input.resourceCacheKey } : {}
      }]
    });
    const saved = result.saved[0];
    return saved?.path ? { kind: input.kind, index: input.index, path: saved.path } : null;
  } catch (error) {
    rethrowLifecycleError(error);
    return null;
  }
}
function buildXhsCurrentNoteMarkdown(detail, media) {
  const mediaByIndex = /* @__PURE__ */ new Map();
  for (const item of media) mediaByIndex.set(item.index, [...mediaByIndex.get(item.index) ?? [], item]);
  const mediaLines = detail.contentType === "video" ? (mediaByIndex.get(0) ?? []).flatMap((item) => item.kind === "video" ? [`[\u89C6\u9891\u6587\u4EF6](${markdownPath(item.path)})`, ""] : []) : detail.images.flatMap((image) => {
    const items = mediaByIndex.get(image.index) ?? [];
    const imageFile = items.find((item) => item.kind === "image");
    const liveFile = items.find((item) => item.kind === "live-video");
    return [
      `### \u7B2C ${image.index + 1} \u9879${image.livePhoto ? "\uFF08\u5B9E\u51B5\u7167\u7247\uFF09" : ""}`,
      "",
      imageFile ? `![\u56FE\u7247 ${image.index + 1}](${markdownPath(imageFile.path, "\u4F5C\u54C1\u8D44\u6E90")})` : "\u9759\u6001\u56FE\u7247\u4FDD\u5B58\u5931\u8D25\u3002",
      "",
      ...image.livePhoto ? [
        liveFile ? `[\u5B9E\u51B5\u89C6\u9891 ${image.index + 1}](${markdownPath(liveFile.path, "\u4F5C\u54C1\u8D44\u6E90")})` : "\u5B9E\u51B5\u89C6\u9891\u4FDD\u5B58\u5931\u8D25\u3002",
        ""
      ] : []
    ];
  });
  const heading = titleFor(detail).replace(/^#+\s*/u, "");
  return [
    `# ${heading}`,
    "",
    `- \u4F5C\u8005\uFF1A${infoValue2(detail.authorName)}`,
    `- \u53D1\u5E03\u65F6\u95F4\uFF1A${formatTime2(detail.createTimeMs)}`,
    `- \u7B14\u8BB0\u94FE\u63A5\uFF1A${detail.sourceUrl}`,
    `- IP\u5C5E\u5730\uFF1A${infoValue2(normalizedIpLocation2(detail.ipLocation))}`,
    `- \u7C7B\u578B\uFF1A${contentLabel(detail.contentType)}`,
    `- \u70B9\u8D5E\uFF1A${infoValue2(detail.likedCount)}`,
    `- \u8BC4\u8BBA\uFF1A${infoValue2(detail.commentCount)}`,
    `- \u6536\u85CF\uFF1A${infoValue2(detail.collectedCount)}`,
    `- \u5206\u4EAB\uFF1A${infoValue2(detail.shareCount)}`,
    ...detail.tags.length ? [`- \u8BDD\u9898\uFF1A${detail.tags.map((tag) => `#${tag.replace(/^#/u, "")}`).join(" ")}`] : [],
    "",
    "## \u7B14\u8BB0\u6B63\u6587",
    "",
    detail.description || "\u2014",
    "",
    "## \u5A92\u4F53",
    "",
    ...mediaLines
  ].join("\n").trimEnd() + "\n";
}
function buildXhsCurrentNoteOutputPaths(detail) {
  const title = fileStem2(titleFor(detail), detail.authorName);
  const basePath = ["\u5C0F\u7EA2\u4E66", `${safeName2(detail.authorName, "\u7B14\u8BB0")}-${detail.noteId}`].join("/");
  const titlePath = `${basePath}/${title}`;
  return {
    title,
    titlePath,
    workResourcesPath: `${titlePath}/\u4F5C\u54C1\u8D44\u6E90`,
    commentResourcesPath: `${titlePath}/\u8BC4\u8BBA\u8D44\u6E90`
  };
}
function videoReference(videoFile) {
  return [
    "- @\u89C6\u9891\uFF1A\u5F53\u524D\u5C0F\u7EA2\u4E66\u89C6\u9891\u5DF2\u4FDD\u5B58\u5E76\u9644\u52A0\u5230\u5BF9\u8BDD\u3002",
    `  - \u89C6\u9891\u6587\u4EF6\uFF1A${markdownCodeSpan2(videoFile)}`
  ].join("\n");
}
function referenceMarkdown(markdownFile) {
  return [
    "- @\u56FE\u6587\uFF1A\u5F53\u524D\u5C0F\u7EA2\u4E66\u56FE\u6587\u8D44\u6599\u5DF2\u751F\u6210\u3002",
    `  - \u7B14\u8BB0 Markdown\uFF1A${markdownCodeSpan2(markdownFile)}`
  ].join("\n");
}
async function downloadCurrentNote(context, payload, signal) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const pageValidation = await validateCurrentPage2(payload);
  if (!pageValidation.ok) return { status: "error", runId, errorCode: pageValidation.errorCode, message: pageValidation.message };
  const detailResult = await readCurrentDetail(context, payload);
  if (!detailResult.ok) return { status: "error", runId, errorCode: detailResult.errorCode, message: detailResult.message };
  const detail = detailResult.detail;
  const paths = buildXhsCurrentNoteOutputPaths(detail);
  const media = [];
  const expectedMediaCount = detail.contentType === "video" ? 1 : detail.images.length + detail.images.filter((image) => image.livePhoto).length;
  if (detail.contentType === "video") {
    (0, import_plugins2.updateActionStatus)({ phase: "running", progress: 20, message: "\u6B63\u5728\u4E0B\u8F7D\u5F53\u524D\u89C6\u9891" });
    const saved = await saveVideoAsset({
      detail,
      url: detail.videoUrl,
      path: paths.titlePath,
      fileName: `${paths.title}.mp4`,
      kind: "video",
      index: 0,
      signal,
      resourceCacheKey: XHS_CURRENT_NOTE_RESOURCE_CACHE_KEY
    });
    if (saved) media.push(saved);
  } else {
    for (let index = 0; index < detail.images.length; index += 1) {
      throwIfCancelled2(signal);
      const image = detail.images[index];
      const progress = 15 + Math.round(index / detail.images.length * 65);
      (0, import_plugins2.updateActionStatus)({ phase: "running", progress, message: `\u6B63\u5728\u4E0B\u8F7D\u5A92\u4F53 ${index + 1}/${detail.images.length}` });
      const staticFile = await saveStaticImage(detail, image, paths.workResourcesPath, signal);
      if (staticFile) media.push(staticFile);
      if (image.livePhoto) {
        const liveFile = await saveVideoAsset({
          detail,
          url: image.liveVideoUrl,
          path: paths.workResourcesPath,
          fileName: `\u5B9E\u51B5_${String(image.index + 1).padStart(2, "0")}.mp4`,
          kind: "live-video",
          index: image.index,
          signal
        });
        if (liveFile) media.push(liveFile);
      }
    }
  }
  throwIfCancelled2(signal);
  const finalValidation = await validateCurrentPage2(payload);
  if (!finalValidation.ok) {
    return {
      status: "error",
      runId,
      errorCode: finalValidation.errorCode,
      message: finalValidation.message,
      outputFiles: media.map((item) => item.path),
      count: media.length,
      collectedCount: expectedMediaCount
    };
  }
  const mediaComplete = media.length === expectedMediaCount;
  if (detail.contentType === "video") {
    const videoFile = media.find((item) => item.kind === "video")?.path;
    if (!videoFile || !mediaComplete) {
      return {
        status: "error",
        runId,
        errorCode: "CURRENT_NOTE_MEDIA_INCOMPLETE",
        message: "\u5F53\u524D\u89C6\u9891\u4E0B\u8F7D\u5931\u8D25",
        outputFiles: media.map((item) => item.path),
        count: media.length,
        collectedCount: expectedMediaCount
      };
    }
    return {
      status: "done",
      runId,
      progress: 100,
      count: 1,
      collectedCount: 1,
      outputFiles: [videoFile],
      dataDir: parentDirectory2(videoFile),
      message: "\u5F53\u524D\u89C6\u9891\u5DF2\u4FDD\u5B58",
      context: {
        referenceOutputFiles: [videoFile],
        referenceMarkdown: videoReference(videoFile),
        persistReferenceResult: true,
        referenceResourceCacheKey: XHS_CURRENT_NOTE_RESOURCE_CACHE_KEY,
        expectedMediaCount,
        savedMediaCount: media.length
      }
    };
  }
  (0, import_plugins2.updateActionStatus)({ phase: "running", progress: 90, message: "\u6B63\u5728\u751F\u6210\u7B14\u8BB0 Markdown" });
  const markdown = await (0, import_plugins2.saveMarkdown)({
    path: paths.titlePath,
    fileName: paths.title,
    markdown: buildXhsCurrentNoteMarkdown(detail, media),
    ...mediaComplete ? { resourceCacheKey: XHS_CURRENT_NOTE_RESOURCE_CACHE_KEY } : {},
    resourceCacheMetadata: {
      noteId: detail.noteId,
      contentType: detail.contentType,
      expectedMediaCount,
      savedMediaCount: media.length
    }
  }).catch((error) => {
    rethrowLifecycleError(error);
    return { ok: false, saved: [], dataDir: void 0, message: "\u7B14\u8BB0 Markdown \u4FDD\u5B58\u5931\u8D25" };
  });
  throwIfCancelled2(signal);
  const markdownFile = markdown.saved[0];
  const outputFiles = [...media.map((item) => item.path), ...markdown.saved.map((item) => item.path)];
  const fileIds = [...media.map((item) => item.fileId), ...markdown.saved.map((item) => item.fileId)].filter((item) => Boolean(item));
  if (!markdownFile) {
    return {
      status: "error",
      runId,
      errorCode: "CURRENT_NOTE_MARKDOWN_FAILED",
      message: "\u5A92\u4F53\u5DF2\u5904\u7406\uFF0C\u4F46\u7B14\u8BB0 Markdown \u751F\u6210\u5931\u8D25",
      outputFiles,
      fileIds,
      count: media.length,
      collectedCount: expectedMediaCount,
      dataDir: parentDirectory2(media[0]?.path ?? "")
    };
  }
  if (!mediaComplete) {
    return {
      status: "error",
      runId,
      errorCode: "CURRENT_NOTE_MEDIA_INCOMPLETE",
      message: `\u7B14\u8BB0\u5A92\u4F53\u6210\u529F ${media.length} \u4E2A\uFF0C\u5931\u8D25 ${expectedMediaCount - media.length} \u4E2A\uFF1B\u5DF2\u4FDD\u7559\u5B9E\u9645\u4EA7\u7269\u4F46\u672A\u767B\u8BB0\u5B8C\u6210\u7F13\u5B58`,
      outputFiles,
      fileIds,
      count: media.length,
      collectedCount: expectedMediaCount,
      dataDir: markdown.dataDir || parentDirectory2(markdownFile.path)
    };
  }
  return {
    status: "done",
    runId,
    progress: 100,
    count: media.length,
    collectedCount: expectedMediaCount,
    // Preview the existing note document; media saving and item order stay unchanged.
    outputFiles: [...markdown.saved.map((item) => item.path), ...media.map((item) => item.path)],
    fileIds: [...markdown.saved.map((item) => item.fileId), ...media.map((item) => item.fileId)].filter((item) => Boolean(item)),
    dataDir: markdown.dataDir || parentDirectory2(markdownFile.path),
    message: `\u5F53\u524D\u7B14\u8BB0\u7684 ${media.length} \u4E2A\u5A92\u4F53\u6587\u4EF6\u548C Markdown \u5DF2\u4FDD\u5B58`,
    context: {
      referenceOutputFiles: [markdownFile.path],
      referenceMarkdown: referenceMarkdown(markdownFile.path),
      persistReferenceResult: true,
      referenceResourceCacheKey: XHS_CURRENT_NOTE_RESOURCE_CACHE_KEY,
      expectedMediaCount,
      savedMediaCount: media.length
    }
  };
}
var runXhsCurrentNoteAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === XHS_CURRENT_NOTE_CANCEL_CAPABILITY) {
    if (context.tabId == null) return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u4E0B\u8F7D\u7684\u5C0F\u7EA2\u4E66\u9875\u9762" };
    const active = activeDownloadsByTab2.get(context.tabId);
    if (!active) return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u4E0B\u8F7D\u4EFB\u52A1\u5DF2\u7ECF\u7ED3\u675F" };
    active.controller.abort();
    await active.finished;
    return { status: "done", runId };
  }
  if (context.capability !== XHS_CURRENT_NOTE_PREPARE_CAPABILITY) {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5C0F\u7EA2\u4E66\u5F53\u524D\u7B14\u8BB0\u52A8\u4F5C" };
  }
  const payload = parsePayload(context.payload);
  if (!payload) return { status: "error", runId, errorCode: "INVALID_PAYLOAD", message: "\u5F53\u524D\u7B14\u8BB0\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u91CD\u65B0\u8BFB\u53D6" };
  if (context.tabId == null) return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u8981\u4E0B\u8F7D\u7684\u5C0F\u7EA2\u4E66\u9875\u9762" };
  if (activeDownloadsByTab2.has(context.tabId)) {
    return { status: "error", runId, errorCode: "ACTION_ALREADY_RUNNING", message: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u9875\u9762\u5DF2\u6709\u4E0B\u8F7D\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C" };
  }
  (0, import_plugins2.updateActionStatus)({ phase: "running", progress: XHS_CURRENT_NOTE_INITIAL_PROGRESS, message: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u7B14\u8BB0" });
  const controller = new AbortController();
  let finish;
  const finished = new Promise((resolve) => {
    finish = resolve;
  });
  activeDownloadsByTab2.set(context.tabId, { controller, finished });
  try {
    return await downloadCurrentNote(context, payload, controller.signal);
  } catch (error) {
    if (controller.signal.aborted || cleanString2(record10(error)?.errorCode) === "ACTION_CANCELLED") {
      return { status: "error", runId, errorCode: "ACTION_CANCELLED", message: "\u52A8\u4F5C\u5DF2\u53D6\u6D88" };
    }
    throw error;
  } finally {
    const active = activeDownloadsByTab2.get(context.tabId);
    if (active?.controller === controller) activeDownloadsByTab2.delete(context.tabId);
    finish();
  }
};

// packages/xhs/xhs/current-note/comment-action-handler.ts
var import_plugins3 = require("@dabi/plugins");

// packages/xhs/xhs/current-note/comments.ts
function record11(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text6(value) {
  return typeof value === "string" ? value.trim() : "";
}
function count(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}
function timestamp(value, id) {
  const parsed = Number(value);
  if (Number.isFinite(parsed) && parsed > 0) return parsed;
  if (!/^[0-9a-f]{24}$/iu.test(id)) return null;
  const seconds = Number.parseInt(id.slice(0, 8), 16);
  return Number.isFinite(seconds) ? seconds * 1e3 : null;
}
function imageUrls(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  return value.flatMap((item) => {
    const url = text6(item).replace(/^http:/iu, "https:");
    if (!/^https:\/\//iu.test(url) || seen.has(url)) return [];
    seen.add(url);
    return [url];
  });
}
function normalizeReply(value) {
  const raw = record11(value);
  const id = text6(raw?.id).toLowerCase();
  if (!raw || !id) return null;
  return {
    id,
    authorName: text6(raw.authorName) || "\u672A\u77E5\u7528\u6237",
    content: text6(raw.content),
    createTimeMs: timestamp(raw.createTimeMs, id),
    ipLocation: text6(raw.ipLocation).replace(/^IP\s*属地\s*[:：]?\s*/u, ""),
    likedCount: count(raw.likedCount),
    images: imageUrls(raw.images)
  };
}
function normalizeComment(value) {
  const raw = record11(value);
  const id = text6(raw?.id).toLowerCase();
  if (!raw || !id) return null;
  const replies = Array.isArray(raw.replies) ? raw.replies.map(normalizeReply).filter((item) => Boolean(item)).slice(0, 1) : [];
  return {
    id,
    authorName: text6(raw.authorName) || "\u672A\u77E5\u7528\u6237",
    content: text6(raw.content),
    createTimeMs: timestamp(raw.createTimeMs, id),
    ipLocation: text6(raw.ipLocation).replace(/^IP\s*属地\s*[:：]?\s*/u, ""),
    likedCount: count(raw.likedCount),
    replyCount: count(raw.replyCount),
    images: imageUrls(raw.images),
    replies
  };
}
function parseXhsCurrentNoteCommentsSnapshot(value) {
  const raw = record11(value);
  if (raw?.ok !== true) return { ok: false, code: text6(raw?.error) || "COMMENTS_NOT_READY" };
  const comments = Array.isArray(raw.comments) ? raw.comments.map(normalizeComment).filter((item) => Boolean(item)) : [];
  const uniqueComments = comments.filter((comment, index) => comments.findIndex((item) => item.id === comment.id) === index);
  const totalValue = Number(raw.totalCount);
  const remainingScrollValue = Number(raw.remainingScrollY);
  return {
    ok: true,
    snapshot: {
      comments: uniqueComments,
      totalCount: Number.isFinite(totalValue) && totalValue >= 0 ? Math.floor(totalValue) : null,
      ended: raw.ended === true,
      loading: raw.loading === true,
      atBottom: raw.atBottom === true,
      remainingScrollY: Number.isFinite(remainingScrollValue) && remainingScrollValue > 0 ? Math.ceil(remainingScrollValue) : 0
    }
  };
}
function buildXhsCurrentNoteCommentsSnapshotJs(noteId) {
  const expectedNoteId = JSON.stringify(noteId.toLowerCase());
  return `(() => {
    try {
      const expectedNoteId = ${expectedNoteId};
      const match = location.pathname.match(/^\\/(?:explore|red_video)\\/([0-9a-f]{24})\\/?$/i);
      const currentNoteId = match ? String(match[1] || '').toLowerCase() : '';
      if (currentNoteId !== expectedNoteId) return { ok: false, error: 'CURRENT_NOTE_CHANGED' };
      const container = document.querySelector('.comments-container');
      const scroller = document.querySelector('.note-scroller');
      if (!container || !scroller) return { ok: false, error: 'COMMENTS_NOT_READY' };
      const clean = (value) => typeof value === 'string' ? value.trim() : '';
      const numeric = (value) => {
        const matched = clean(value).replace(/,/g, '').match(/\\d+/);
        return matched ? Number(matched[0]) : 0;
      };
      const imageUrls = (item) => Array.from(item.querySelectorAll('.comment-picture img'))
        .map((image) => clean(image.currentSrc || image.src).replace(/^http:/i, 'https:'))
        .filter((url, index, values) => /^https:\\/\\//i.test(url) && values.indexOf(url) === index);
      const readItem = (item, reply) => {
        const id = clean(item.id).replace(/^comment-/i, '').toLowerCase();
        const date = item.querySelector('.info .date');
        const dateChildren = date ? Array.from(date.children) : [];
        const location = date ? clean((date.querySelector('.location') || {}).textContent) : '';
        const dateText = dateChildren.length ? clean(dateChildren[0].textContent) : '';
        const seconds = /^[0-9a-f]{24}$/i.test(id) ? Number.parseInt(id.slice(0, 8), 16) : NaN;
        return {
          id,
          authorName: clean((item.querySelector('.author .name') || {}).textContent),
          content: clean((item.querySelector('.content .note-text') || item.querySelector('.content') || {}).innerText),
          createTimeMs: Number.isFinite(seconds) ? seconds * 1000 : null,
          displayedTime: dateText,
          ipLocation: location,
          likedCount: numeric((item.querySelector('.interactions .like .count') || {}).textContent),
          replyCount: reply ? 0 : numeric((item.querySelector('.interactions .reply .count') || {}).textContent),
          images: imageUrls(item),
        };
      };
      const comments = Array.from(container.querySelectorAll('.parent-comment')).flatMap((parent) => {
        const item = parent.querySelector(':scope > .comment-item');
        if (!item) return [];
        const comment = readItem(item, false);
        const replyItems = Array.from(parent.querySelectorAll(':scope > .reply-container .comment-item-sub')).slice(0, 1);
        return [{ ...comment, replies: replyItems.map((reply) => readItem(reply, true)) }];
      });
      const totalText = clean((container.querySelector(':scope > .total') || {}).textContent);
      const totalCount = numeric(totalText);
      const tailText = clean(container.textContent).slice(-120);
      const ended = /(?:\u6CA1\u6709\u66F4\u591A\u8BC4\u8BBA|\u6CA1\u6709\u66F4\u591A\u4E86|\u5230\u5E95\u4E86|THE END)/i.test(tailText)
        || Boolean(container.querySelector('.no-more, .end-container, [class*="no-more"]'));
      const loading = Boolean(container.querySelector('.loading, [class*="loading"]'));
      const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 12;
      const remainingScrollY = Math.max(0, scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop);
      return { ok: true, comments, totalCount, ended, loading, atBottom, remainingScrollY };
    } catch (error) {
      return { ok: false, error: 'COMMENTS_READ_FAILED' };
    }
  })()`;
}
function formatDateTime(milliseconds) {
  if (milliseconds == null) return "\u65F6\u95F4\u672A\u77E5";
  const parts = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date(milliseconds));
  const value = (type) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")} ${value("hour")}:${value("minute")}`;
}
function metadataLine(input) {
  return [
    formatDateTime(input.createTimeMs),
    input.ipLocation || "IP\u672A\u77E5",
    `${input.likedCount}\u8D5E`,
    ...input.replyCount == null ? [] : [`${input.replyCount}\u6761\u56DE\u590D`]
  ].join(" \xB7 ");
}
function markdownImagePath2(fileName) {
  return `./${encodeURI(`\u8BC4\u8BBA\u8D44\u6E90/${fileName}`).replace(/\(/gu, "%28").replace(/\)/gu, "%29")}`;
}
function commentImageFileName(commentIndex, imageIndex) {
  return `\u8BC4\u8BBA${String(commentIndex + 1).padStart(3, "0")}_\u56FE\u7247${String(imageIndex + 1).padStart(2, "0")}.webp`;
}
function replyImageFileName(commentIndex, replyIndex, imageIndex) {
  return `\u8BC4\u8BBA${String(commentIndex + 1).padStart(3, "0")}_\u56DE\u590D${String(replyIndex + 1).padStart(2, "0")}_\u56FE\u7247${String(imageIndex + 1).padStart(2, "0")}.webp`;
}
function quoteLines(value) {
  return (value || "\u2014").split(/\r?\n/u).map((line) => `> ${line}`);
}
function buildXhsCurrentNoteCommentsMarkdown(detail, comments) {
  const lines = [
    "# \u8BC4\u8BBA",
    "",
    `- \u4F5C\u54C1\uFF1A${detail.title || detail.description.split(/\r?\n/u)[0] || detail.noteId}`,
    ""
  ];
  comments.forEach((comment, commentIndex) => {
    lines.push(`## ${commentIndex + 1}. ${comment.authorName}`, "", comment.content || "\u2014", "");
    comment.images.forEach((_url, imageIndex) => {
      lines.push(`![\u8BC4\u8BBA\u56FE\u7247 ${imageIndex + 1}](${markdownImagePath2(commentImageFileName(commentIndex, imageIndex))})`);
    });
    if (comment.images.length) lines.push("");
    lines.push(metadataLine(comment), "");
    comment.replies.forEach((reply, replyIndex) => {
      lines.push(`> \u56DE\u590D \xB7 **${reply.authorName}**`, ">", ...quoteLines(reply.content), ">");
      reply.images.forEach((_url, imageIndex) => {
        lines.push(`> ![\u56DE\u590D\u56FE\u7247 ${imageIndex + 1}](${markdownImagePath2(replyImageFileName(commentIndex, replyIndex, imageIndex))})`);
      });
      if (reply.images.length) lines.push(">");
      lines.push(`> ${metadataLine(reply)}`, "");
    });
  });
  return `${lines.join("\n").trimEnd()}
`;
}

// packages/xhs/xhs/current-note/comment-action-handler.ts
var COMMENT_PAGE_LIMIT = 20;
var COMMENT_RENDER_TIMEOUT_MS = 12e3;
var COMMENT_BOTTOM_OVERSCROLL_PX = 360;
var COMMENT_MIN_SCROLL_DELTA_PX = 720;
var activeCommentDownloadsByTab = /* @__PURE__ */ new Map();
function waitForCancelableTask(task, signal) {
  throwIfCancelled2(signal);
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      try {
        throwIfCancelled2(signal);
      } catch (error) {
        reject(error);
      }
    };
    signal.addEventListener("abort", onAbort, { once: true });
    task.then(
      (value) => {
        signal.removeEventListener("abort", onAbort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener("abort", onAbort);
        reject(error);
      }
    );
  });
}
function record12(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString3(value) {
  return typeof value === "string" ? value.trim() : "";
}
function buildPrepareCommentImagesJs(items) {
  return `(() => {
    const items = ${JSON.stringify(items)};
    const normalizeUrl = (value) => String(value || '').trim().replace(/^http:/i, 'https:');
    const toBase64 = (blob) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const value = typeof reader.result === 'string' ? reader.result : '';
        const comma = value.indexOf(',');
        comma >= 0 ? resolve(value.slice(comma + 1)) : reject(new Error('INVALID_IMAGE_DATA'));
      };
      reader.onerror = () => reject(new Error('IMAGE_READ_FAILED'));
      reader.readAsDataURL(blob);
    });
    const toWebpBlob = (image, width, height) => new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) return reject(new Error('IMAGE_CANVAS_UNAVAILABLE'));
        context.drawImage(image, 0, 0, width, height);
        canvas.toBlob((blob) => {
          blob && blob.size && /^image\\/webp(?:;|$)/i.test(blob.type)
            ? resolve(blob)
            : reject(new Error('IMAGE_WEBP_ENCODE_FAILED'));
        }, 'image/webp', 0.92);
      } catch (error) {
        reject(error);
      }
    });
    const renderedImages = new Map();
    Array.from(document.querySelectorAll('.comments-container .comment-picture img')).forEach((image) => {
      const urls = [image.currentSrc, image.src, image.getAttribute('src')].map(normalizeUrl).filter(Boolean);
      urls.forEach((url) => {
        if (!renderedImages.has(url)) renderedImages.set(url, image);
      });
    });
    const readRenderedImage = async (item) => {
      const image = renderedImages.get(normalizeUrl(item.url));
      if (!image || !image.complete || !image.naturalWidth || !image.naturalHeight) return null;
      try {
        return await toWebpBlob(image, image.naturalWidth, image.naturalHeight);
      } catch {
        return null;
      }
    };
    const fetchImage = async (item) => {
      const response = await fetch(item.url, { credentials: 'include', referrer: location.href });
      if (!response.ok) throw new Error('IMAGE_HTTP_' + response.status);
      const blob = await response.blob();
      if (!blob.size || !/^image\\//i.test(blob.type)) throw new Error('INVALID_IMAGE_RESPONSE');
      if (/^image\\/webp(?:;|$)/i.test(blob.type)) return blob;
      const bitmap = await createImageBitmap(blob);
      try {
        return await toWebpBlob(bitmap, bitmap.width, bitmap.height);
      } finally {
        bitmap.close();
      }
    };
    const prepared = new Array(items.length);
    let cursor = 0;
    const worker = async () => {
      for (;;) {
        const index = cursor++;
        if (index >= items.length) return;
        const item = items[index];
        const blob = await readRenderedImage(item) || await fetchImage(item);
        prepared[index] = { fileName: item.fileName, title: item.title, mimeType: 'image/webp', base64: await toBase64(blob) };
      }
    };
    return Promise.all(Array.from({ length: Math.min(3, items.length) }, () => worker()))
      .then(() => ({ ok: true, prepared }))
      .catch(() => ({ ok: false, error: 'COMMENT_IMAGE_READ_FAILED' }));
  })()`;
}
async function prepareCommentImages(items, signal) {
  if (items.length === 0) return [];
  const raw = record12(await waitForCancelableTask(
    (0, import_plugins3.evalPage)(buildPrepareCommentImagesJs(items), { timeoutMs: 6e4 }).catch(() => null),
    signal
  ));
  if (raw?.ok !== true || !Array.isArray(raw.prepared) || raw.prepared.length !== items.length) return null;
  const prepared = raw.prepared.flatMap((value) => {
    const item = record12(value);
    const fileName = cleanString3(item?.fileName);
    const base64 = cleanString3(item?.base64);
    const mimeType = cleanString3(item?.mimeType);
    const title = cleanString3(item?.title);
    return fileName && base64 && /^image\//iu.test(mimeType) ? [{ fileName, base64, mimeType, title }] : [];
  });
  return prepared.length === items.length ? prepared : null;
}
async function readCommentsSnapshot(noteId) {
  const raw = await (0, import_plugins3.evalPage)(buildXhsCurrentNoteCommentsSnapshotJs(noteId)).catch(() => null);
  return parseXhsCurrentNoteCommentsSnapshot(raw);
}
async function waitForInitialComments(noteId, signal) {
  const startedAt = Date.now();
  let lastCode = "COMMENTS_NOT_READY";
  while (Date.now() - startedAt < 1e4) {
    throwIfCancelled2(signal);
    const result = await readCommentsSnapshot(noteId);
    if (result.ok) {
      if (result.snapshot.comments.length > 0 && !result.snapshot.loading || result.snapshot.ended || result.snapshot.totalCount === 0) return result;
    } else {
      lastCode = result.code;
      if (lastCode === "CURRENT_NOTE_CHANGED") return result;
    }
    await waitForDownload2(250, signal);
  }
  return { ok: false, code: lastCode };
}
async function waitForRenderedComments(noteId, previousCount, signal) {
  const startedAt = Date.now();
  let last = null;
  while (Date.now() - startedAt < COMMENT_RENDER_TIMEOUT_MS) {
    throwIfCancelled2(signal);
    const result = await readCommentsSnapshot(noteId);
    if (!result.ok) {
      if (result.code === "CURRENT_NOTE_CHANGED") return null;
    } else {
      last = result.snapshot;
      if (!last.loading && (last.comments.length > previousCount || last.ended)) return last;
    }
    await waitForDownload2(250, signal);
  }
  if (!last) return null;
  return last.comments.length > previousCount || last.ended ? last : null;
}
function randomCommentPageDelayMs(random = Math.random) {
  return 2e3 + Math.floor(Math.max(0, Math.min(0.999999, random())) * 2001);
}
async function collectXhsCurrentNoteComments(payload, signal, random = Math.random) {
  const initial = await waitForInitialComments(payload.noteId, signal);
  if (!initial.ok) {
    const changed = initial.code === "CURRENT_NOTE_CHANGED";
    return {
      ok: false,
      errorCode: changed ? "CURRENT_NOTE_CHANGED" : "CURRENT_NOTE_COMMENTS_NOT_READY",
      message: changed ? "\u9875\u9762\u5DF2\u7ECF\u5207\u6362\u5230\u53E6\u4E00\u7BC7\u7B14\u8BB0\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" : "\u5F53\u524D\u8BC4\u8BBA\u533A\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"
    };
  }
  let snapshot = initial.snapshot;
  let remainingPageCalls = COMMENT_PAGE_LIMIT;
  while (snapshot.comments.length < XHS_CURRENT_NOTE_AUTO_LOAD_COMMENT_LIMIT && !snapshot.ended && remainingPageCalls > 0) {
    throwIfCancelled2(signal);
    const delay = randomCommentPageDelayMs(random);
    (0, import_plugins3.updateActionStatus)({
      phase: "running",
      progress: 20 + Math.round(snapshot.comments.length / XHS_CURRENT_NOTE_AUTO_LOAD_COMMENT_LIMIT * 55),
      message: `\u5DF2\u83B7\u53D6 ${snapshot.comments.length} \u6761\u8BC4\u8BBA`
    });
    await waitForDownload2(delay, signal);
    throwIfCancelled2(signal);
    const latest = await readCommentsSnapshot(payload.noteId);
    if (!latest.ok) {
      const changed = latest.code === "CURRENT_NOTE_CHANGED";
      return {
        ok: false,
        errorCode: changed ? "CURRENT_NOTE_CHANGED" : "CURRENT_NOTE_COMMENTS_NOT_READY",
        message: changed ? "\u9875\u9762\u5DF2\u7ECF\u5207\u6362\u5230\u53E6\u4E00\u7BC7\u7B14\u8BB0\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" : "\u5F53\u524D\u8BC4\u8BBA\u533A\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"
      };
    }
    snapshot = latest.snapshot;
    if (snapshot.ended || snapshot.comments.length >= XHS_CURRENT_NOTE_AUTO_LOAD_COMMENT_LIMIT) {
      break;
    }
    const beforeCount = snapshot.comments.length;
    try {
      await import_plugins3.browser.scroll({
        // 只滚到“本次页面”的底部，避免一个超大滚动在内容追加后继续向下，
        // 从而绕过 2～4 秒间隔连续触发多页请求。
        deltaY: Math.max(
          COMMENT_MIN_SCROLL_DELTA_PX,
          snapshot.remainingScrollY + COMMENT_BOTTOM_OVERSCROLL_PX
        ),
        target: { selector: ".note-scroller" },
        humanize: true
      }, { timeoutMs: 12e3 });
    } catch (error) {
      rethrowLifecycleError(error);
      return { ok: false, errorCode: "CURRENT_NOTE_COMMENTS_SCROLL_FAILED", message: "\u8BC4\u8BBA\u533A\u52A0\u8F7D\u4E0B\u4E00\u9875\u5931\u8D25" };
    }
    remainingPageCalls -= 1;
    if (signal.aborted) {
      throwIfCancelled2(signal);
    }
    const rendered = await waitForRenderedComments(payload.noteId, beforeCount, signal);
    if (!rendered) {
      return { ok: false, errorCode: "CURRENT_NOTE_COMMENTS_RENDER_FAILED", message: "\u8BC4\u8BBA\u533A\u6CA1\u6709\u52A0\u8F7D\u51FA\u66F4\u591A\u8BC4\u8BBA\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58" };
    }
    snapshot = rendered;
  }
  return { ok: true, comments: snapshot.comments };
}
function commentReference(markdownFile) {
  return [
    "- @\u8BC4\u8BBA\uFF1A\u5F53\u524D\u5C0F\u7EA2\u4E66\u4F5C\u54C1\u8BC4\u8BBA\u5DF2\u4FDD\u5B58\u3002",
    `  - \u8BC4\u8BBA Markdown\uFF1A${markdownCodeSpan2(markdownFile)}`
  ].join("\n");
}
async function downloadCurrentNoteComments(context, payload, signal) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const pageValidation = await validateCurrentPage2(payload);
  if (!pageValidation.ok) return { status: "error", runId, errorCode: pageValidation.errorCode, message: pageValidation.message };
  const detailResult = await readCurrentDetail(context, payload);
  if (!detailResult.ok) return { status: "error", runId, errorCode: detailResult.errorCode, message: detailResult.message };
  (0, import_plugins3.updateActionStatus)({ phase: "running", progress: 15, message: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u4F5C\u54C1\u8BC4\u8BBA" });
  const collected = await collectXhsCurrentNoteComments(payload, signal);
  if (!collected.ok) return { status: "error", runId, errorCode: collected.errorCode, message: collected.message };
  throwIfCancelled2(signal);
  const finalValidation = await validateCurrentPage2(payload);
  if (!finalValidation.ok) return { status: "error", runId, errorCode: finalValidation.errorCode, message: finalValidation.message };
  const detail = detailResult.detail;
  const output = buildXhsCurrentNoteOutputPaths(detail);
  const markdown = buildXhsCurrentNoteCommentsMarkdown(detail, collected.comments);
  const imageItems = collected.comments.flatMap((comment, commentIndex) => [
    ...comment.images.map((url, imageIndex) => ({
      url,
      fileName: commentImageFileName(commentIndex, imageIndex),
      title: `\u8BC4\u8BBA ${commentIndex + 1} \u56FE\u7247 ${imageIndex + 1}`
    })),
    ...comment.replies.flatMap((reply, replyIndex) => reply.images.map((url, imageIndex) => ({
      url,
      fileName: replyImageFileName(commentIndex, replyIndex, imageIndex),
      title: `\u8BC4\u8BBA ${commentIndex + 1} \u56DE\u590D\u56FE\u7247 ${imageIndex + 1}`
    })))
  ]);
  (0, import_plugins3.updateActionStatus)({ phase: "running", progress: 78, message: "\u6B63\u5728\u5B8C\u6574\u8BFB\u53D6\u8BC4\u8BBA\u56FE\u7247" });
  const preparedImages = await prepareCommentImages(imageItems, signal);
  if (!preparedImages) {
    return {
      status: "error",
      runId,
      errorCode: "CURRENT_NOTE_COMMENT_IMAGES_READ_FAILED",
      message: "\u8BC4\u8BBA\u56FE\u7247\u6CA1\u6709\u5168\u90E8\u8BFB\u53D6\u6210\u529F\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58"
    };
  }
  throwIfCancelled2(signal);
  (0, import_plugins3.updateActionStatus)({ phase: "running", progress: 88, message: "\u6B63\u5728\u4FDD\u5B58\u8BC4\u8BBA\u548C\u56FE\u7247" });
  const savedImages = preparedImages.length ? await (0, import_plugins3.saveImages)({
    mode: "files",
    path: output.commentResourcesPath,
    items: preparedImages
  }).catch((error) => {
    rethrowLifecycleError(error);
    return { ok: false, saved: [], failed: [], dataDir: void 0, message: "\u8BC4\u8BBA\u56FE\u7247\u4FDD\u5B58\u5931\u8D25" };
  }) : { ok: true, saved: [], failed: [], dataDir: void 0, message: void 0 };
  if (!savedImages.ok || savedImages.failed.length > 0 || savedImages.saved.length !== preparedImages.length) {
    return {
      status: "error",
      runId,
      errorCode: "CURRENT_NOTE_COMMENTS_SAVE_FAILED",
      message: savedImages.message || "\u8BC4\u8BBA\u56FE\u7247\u4FDD\u5B58\u5931\u8D25"
    };
  }
  const savedMarkdown = await (0, import_plugins3.saveMarkdown)({
    path: output.titlePath,
    fileName: "\u8BC4\u8BBA",
    markdown,
    resourceCacheKey: XHS_CURRENT_NOTE_COMMENTS_RESOURCE_CACHE_KEY,
    resourceCacheMetadata: {
      noteId: detail.noteId,
      topLevelCommentCount: collected.comments.length,
      imageCount: imageItems.length
    }
  }).catch((error) => {
    rethrowLifecycleError(error);
    return { ok: false, saved: [], dataDir: void 0, message: "\u8BC4\u8BBA Markdown \u4FDD\u5B58\u5931\u8D25" };
  });
  const markdownFile = savedMarkdown.saved[0];
  if (!savedMarkdown.ok || !markdownFile) {
    return {
      status: "error",
      runId,
      errorCode: "CURRENT_NOTE_COMMENTS_SAVE_FAILED",
      message: savedMarkdown.message || "\u8BC4\u8BBA Markdown \u4FDD\u5B58\u5931\u8D25"
    };
  }
  const outputFiles = [markdownFile.path, ...savedImages.saved.map((file) => file.path)];
  const fileIds = [markdownFile.fileId, ...savedImages.saved.map((file) => file.fileId)].filter((fileId) => Boolean(fileId));
  return {
    status: "done",
    runId,
    progress: 100,
    count: collected.comments.length,
    collectedCount: collected.comments.length,
    outputFiles,
    fileIds,
    dataDir: savedMarkdown.dataDir || parentDirectory2(markdownFile.path),
    message: `\u5DF2\u4FDD\u5B58 ${collected.comments.length} \u6761\u4E00\u7EA7\u8BC4\u8BBA${imageItems.length ? `\u548C ${imageItems.length} \u5F20\u8BC4\u8BBA\u56FE\u7247` : ""}`,
    context: {
      referenceOutputFiles: [markdownFile.path],
      referenceMarkdown: commentReference(markdownFile.path),
      persistReferenceResult: true,
      referenceResourceCacheKey: XHS_CURRENT_NOTE_COMMENTS_RESOURCE_CACHE_KEY,
      topLevelCommentCount: collected.comments.length,
      commentImageCount: imageItems.length
    }
  };
}
var runXhsCurrentNoteCommentAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === XHS_CURRENT_NOTE_CANCEL_COMMENTS_CAPABILITY) {
    if (context.tabId == null) return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u4E0B\u8F7D\u8BC4\u8BBA\u7684\u5C0F\u7EA2\u4E66\u9875\u9762" };
    const active = activeCommentDownloadsByTab.get(context.tabId);
    if (!active) return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u8BC4\u8BBA\u4E0B\u8F7D\u4EFB\u52A1\u5DF2\u7ECF\u7ED3\u675F" };
    active.controller.abort();
    await active.finished;
    return { status: "done", runId };
  }
  if (context.capability !== XHS_CURRENT_NOTE_PREPARE_COMMENTS_CAPABILITY) {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5C0F\u7EA2\u4E66\u8BC4\u8BBA\u52A8\u4F5C" };
  }
  const payload = parsePayload(context.payload);
  if (!payload) return { status: "error", runId, errorCode: "INVALID_PAYLOAD", message: "\u5F53\u524D\u7B14\u8BB0\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u91CD\u65B0\u8BFB\u53D6" };
  if (context.tabId == null) return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u8981\u4E0B\u8F7D\u8BC4\u8BBA\u7684\u5C0F\u7EA2\u4E66\u9875\u9762" };
  if (activeCommentDownloadsByTab.has(context.tabId)) {
    return { status: "error", runId, errorCode: "ACTION_ALREADY_RUNNING", message: "\u5F53\u524D\u9875\u9762\u5DF2\u6709\u8BC4\u8BBA\u4E0B\u8F7D\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C" };
  }
  (0, import_plugins3.updateActionStatus)({ phase: "running", progress: XHS_CURRENT_NOTE_COMMENTS_INITIAL_PROGRESS, message: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u4F5C\u54C1\u8BC4\u8BBA" });
  const controller = new AbortController();
  let finish;
  const finished = new Promise((resolve) => {
    finish = resolve;
  });
  activeCommentDownloadsByTab.set(context.tabId, { controller, finished });
  try {
    return await downloadCurrentNoteComments(context, payload, controller.signal);
  } catch (error) {
    if (controller.signal.aborted || cleanString3(record12(error)?.errorCode) === "ACTION_CANCELLED") {
      return { status: "error", runId, errorCode: "ACTION_CANCELLED", message: "\u52A8\u4F5C\u5DF2\u53D6\u6D88" };
    }
    throw error;
  } finally {
    const active = activeCommentDownloadsByTab.get(context.tabId);
    if (active?.controller === controller) activeCommentDownloadsByTab.delete(context.tabId);
    finish();
  }
};

// packages/xhs/xhs/current-note/viewmodel.ts
function countLabel(value) {
  if (value == null) return "\u2014";
  if (value >= 1e4) return `${Number((value / 1e4).toFixed(value >= 1e5 ? 1 : 2))}\u4E07`;
  return value;
}
function dateLabel(value) {
  if (value == null) return "\u2014";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleString("zh-CN", { hour12: false }) : "\u2014";
}
function compactDateLabel(value) {
  if (value == null) return "";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleDateString("zh-CN") : "";
}
function durationLabel(seconds) {
  if (seconds == null || seconds < 0) return "";
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total % 3600 / 60);
  const rest = total % 60;
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}` : `${minutes}:${String(rest).padStart(2, "0")}`;
}
function displayTitle(title, description) {
  return title || description.split(/\r?\n/u).map((line) => line.trim()).find(Boolean) || "\u5F53\u524D\u7B14\u8BB0";
}
function contentLabel2(type) {
  if (type === "video") return "\u5C0F\u7EA2\u4E66\u89C6\u9891";
  if (type === "image") return "\u5C0F\u7EA2\u4E66\u56FE\u6587";
  if (type === "live-photo") return "\u5C0F\u7EA2\u4E66\u5B9E\u51B5\u7167\u7247";
  if (type === "mixed-image-live-photo") return "\u5C0F\u7EA2\u4E66\u56FE\u6587 \xB7 \u5B9E\u51B5";
  return "\u5C0F\u7EA2\u4E66\u7B14\u8BB0";
}
function surfaceLabel(page, urlValue) {
  if (page.surface === "explore-modal") {
    let source = "";
    try {
      source = new URL(urlValue).searchParams.get("xsec_source")?.trim().toLowerCase() ?? "";
    } catch {
    }
    if (source === "pc_feed") return "\u9996\u9875\u8BE6\u60C5";
    if (source === "pc_search") return "\u641C\u7D22\u8BE6\u60C5";
    if (source === "pc_user") return "\u535A\u4E3B\u8BE6\u60C5";
    if (source === "pc_note") return "\u5173\u8054\u7B14\u8BB0\u8BE6\u60C5";
    return "\u7B14\u8BB0\u8BE6\u60C5";
  }
  if (page.surface === "explore-page") return "\u72EC\u7ACB\u7B14\u8BB0\u9875";
  if (page.surface === "red-video-modal") return "RED \u8BE6\u60C5";
  if (page.surface === "red-video-page") return "RED \u72EC\u7ACB\u8BE6\u60C5\u9875";
  return "\u5F53\u524D\u9875\u9762";
}
function noteMessage(detail, page, url) {
  const livePhotoCount = detail.images.filter((image) => image.livePhoto).length;
  return [
    `**${contentLabel2(detail.contentType)}**`,
    "",
    `- \u535A\u4E3B\uFF1A${detail.authorName || "\u2014"}`,
    `- \u6807\u9898\uFF1A${displayTitle(detail.title, detail.description)}`,
    `- \u65E5\u671F\uFF1A${dateLabel(detail.createTimeMs)}`,
    `- \u6765\u6E90\uFF1A${surfaceLabel(page, url)}`,
    ...detail.contentType === "video" && durationLabel(detail.durationSeconds) ? [`- \u65F6\u957F\uFF1A${durationLabel(detail.durationSeconds)}`] : [],
    ...detail.contentType !== "video" ? [`- \u56FE\u7247\uFF1A${detail.images.length} \u5F20`] : [],
    ...livePhotoCount ? [`- \u5B9E\u51B5\uFF1A${livePhotoCount} \u9879`] : [],
    `- \u70B9\u8D5E\uFF1A${countLabel(detail.likedCount)}`,
    `- \u8BC4\u8BBA\uFF1A${countLabel(detail.commentCount)}`,
    `- \u6536\u85CF\uFF1A${countLabel(detail.collectedCount)}`,
    `- \u5206\u4EAB\uFF1A${countLabel(detail.shareCount)}`,
    ...detail.tags.length ? [`- \u8BDD\u9898\uFF1A${detail.tags.map((tag) => `#${tag}`).join(" ")}`] : []
  ].join("\n");
}
function statusSection(data) {
  if (data.availability === "login-required") {
    return { kind: "status", id: "xhs-current-note-login", title: "\u9700\u8981\u767B\u5F55", message: "\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66\u3002", tone: "warning" };
  }
  if (data.availability === "unavailable") {
    return { kind: "status", id: "xhs-current-note-unavailable", title: "\u5F53\u524D\u7B14\u8BB0\u4E0D\u53EF\u8BBF\u95EE", message: "\u5F53\u524D\u9875\u9762\u660E\u786E\u63D0\u793A\u7B14\u8BB0\u65E0\u6CD5\u6D4F\u89C8\uFF0C\u53EF\u80FD\u5DF2\u5220\u9664\u3001\u8BBE\u4E3A\u79C1\u5BC6\u6216\u8BBF\u95EE\u51ED\u8BC1\u5DF2\u5931\u6548\u3002", tone: "warning" };
  }
  if (data.availability === "verification-required") {
    return { kind: "status", id: "xhs-current-note-verification", title: "\u9700\u8981\u5B89\u5168\u9A8C\u8BC1", message: "\u5C0F\u7EA2\u4E66\u9700\u8981\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u5C0F\u7EA2\u4E66\u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\u540E\u91CD\u65B0\u6253\u5F00\u7B14\u8BB0\u3002", tone: "warning" };
  }
  if (data.availability === "read-failed") {
    return { kind: "status", id: "xhs-current-note-read-failed", title: "\u7B14\u8BB0\u8BFB\u53D6\u5931\u8D25", message: "\u5F53\u524D\u7B14\u8BB0\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u8BF7\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u65B0\u6253\u5F00\u7B14\u8BB0\u3002", tone: "danger" };
  }
  if (data.availability === "unsupported") {
    return {
      kind: "status",
      id: "xhs-current-note-unsupported",
      title: "\u5F53\u524D\u7B14\u8BB0\u6682\u4E0D\u652F\u6301",
      message: data.detail?.unsupportedReason || "\u5F53\u524D\u7B14\u8BB0\u6CA1\u6709\u53EF\u7528\u7684\u89C6\u9891\u6216\u56FE\u7247\u3002",
      tone: "warning"
    };
  }
  return null;
}
function buildXhsCurrentNoteResult(input) {
  const { data, page } = input;
  const detail = data.detail;
  const ready = data.availability === "ready" && Boolean(detail);
  const title = detail ? displayTitle(detail.title, detail.description) : `\u7B14\u8BB0 ${data.noteId}`;
  const entityKey = `xhs:note:${data.noteId}`;
  const resourceLabel = detail?.contentType === "video" ? "\u89C6\u9891" : "\u56FE\u6587";
  const action = detail && ready ? {
    id: "download-xhs-current-note",
    type: "download",
    label: "\u4E0B\u8F7D",
    capability: XHS_CURRENT_NOTE_PREPARE_CAPABILITY,
    payload: {
      noteId: detail.noteId,
      pageInstanceId: data.pageInstanceId,
      contentType: detail.contentType,
      authorId: detail.authorId
    },
    defaultState: "ready",
    tooltip: detail.contentType === "video" ? "\u4E0B\u8F7D\u5F53\u524D\u89C6\u9891 MP4" : "\u4E0B\u8F7D\u5F53\u524D\u56FE\u6587\u5A92\u4F53\u5E76\u751F\u6210 Markdown",
    metadata: {
      cacheResourceKind: "xhs.current-note",
      cacheSourceIdentity: `${data.noteId}|current-note-v3`,
      cacheDateBucket: false,
      cacheResourceKey: XHS_CURRENT_NOTE_RESOURCE_CACHE_KEY,
      referenceOutputFromCache: true,
      cacheLabel: resourceLabel,
      readyTooltip: detail.contentType === "video" ? "\u70B9\u51FB\u4E0B\u8F7D\u5F53\u524D\u89C6\u9891" : "\u70B9\u51FB\u4E0B\u8F7D\u5F53\u524D\u56FE\u6587",
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: "\u6B63\u5728\u8BFB\u53D6\u5E76\u4E0B\u8F7D\u5F53\u524D\u7B14\u8BB0",
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u5F53\u524D\u7B14\u8BB0\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
      initialProgress: XHS_CURRENT_NOTE_INITIAL_PROGRESS,
      cancelCapability: XHS_CURRENT_NOTE_CANCEL_CAPABILITY,
      cancelActionId: "cancel-xhs-current-note-download",
      silentCancelErrorCodes: "ACTION_CANCELLED",
      silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
    }
  } : null;
  const resource = action ? {
    id: `xhs-current-note:${data.noteId}:note`,
    title: resourceLabel,
    type: detail?.contentType === "video" ? "video-set" : "document",
    previewable: true,
    actions: [action],
    metadata: {
      doneAction: "preview",
      cardActionId: action.id,
      ...detail?.contentType === "video" ? { count: 1 } : detail ? { count: detail.images.length } : {}
    }
  } : null;
  const commentsTooltip = detail?.commentCount != null && detail.commentCount < XHS_CURRENT_NOTE_AUTO_LOAD_COMMENT_LIMIT ? "\u4E0B\u8F7D\u5168\u90E8\u8BC4\u8BBA" : `\u4E0B\u8F7D\u524D ${XHS_CURRENT_NOTE_AUTO_LOAD_COMMENT_LIMIT} \u6761\u8BC4\u8BBA`;
  const commentsAction = detail && ready && detail.commentCount !== 0 ? {
    id: "download-xhs-current-note-comments",
    type: "download",
    label: "\u4E0B\u8F7D",
    capability: XHS_CURRENT_NOTE_PREPARE_COMMENTS_CAPABILITY,
    payload: {
      noteId: detail.noteId,
      pageInstanceId: data.pageInstanceId,
      contentType: detail.contentType,
      authorId: detail.authorId
    },
    defaultState: "ready",
    tooltip: commentsTooltip,
    metadata: {
      cacheResourceKind: "xhs.current-note-comments",
      cacheSourceIdentity: `${data.noteId}|comments-v3`,
      cacheDateBucket: false,
      cacheResourceKey: XHS_CURRENT_NOTE_COMMENTS_RESOURCE_CACHE_KEY,
      referenceOutputFromCache: true,
      cacheLabel: "\u8BC4\u8BBA",
      readyTooltip: commentsTooltip,
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: "\u6B63\u5728\u5206\u9875\u8BFB\u53D6\u5F53\u524D\u4F5C\u54C1\u8BC4\u8BBA",
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u8BC4\u8BBA\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8\u3002",
      initialProgress: XHS_CURRENT_NOTE_COMMENTS_INITIAL_PROGRESS,
      interactionNotice: true,
      blockInteraction: true,
      cancelCapability: XHS_CURRENT_NOTE_CANCEL_COMMENTS_CAPABILITY,
      cancelActionId: "cancel-xhs-current-note-comments-download",
      silentCancelErrorCodes: "ACTION_CANCELLED",
      silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
    }
  } : null;
  const commentsResource = commentsAction ? {
    id: `xhs-current-note:${data.noteId}:comments`,
    title: "\u8BC4\u8BBA",
    type: "document",
    previewable: true,
    actions: [commentsAction],
    metadata: {
      doneAction: "preview",
      cardActionId: commentsAction.id,
      ...detail?.commentCount != null ? { count: detail.commentCount } : {}
    }
  } : null;
  const resources = [resource, commentsResource].filter((item) => Boolean(item));
  const sections = [];
  if (resources.length) sections.push({ kind: "resources", id: "xhs-current-note-resource", title: "\u4E0B\u8F7D", resourceIds: resources.map((item) => item.id) });
  const status = statusSection(data);
  if (status) sections.push(status);
  const suggestionLabel = detail?.contentType === "video" ? "\u5206\u6790\u5F53\u524D\u89C6\u9891" : detail?.contentType === "image" ? "\u5206\u6790\u5F53\u524D\u56FE\u6587" : "\u5206\u6790\u5F53\u524D\u7B14\u8BB0";
  const suggestionPrompt = detail?.contentType === "video" ? "\u8BF7\u8BFB\u53D6\u5F53\u524D\u5C0F\u7EA2\u4E66\u89C6\u9891\uFF0C\u5206\u6790\u9009\u9898\u3001\u5F00\u5934\u3001\u5185\u5BB9\u7ED3\u6784\u3001\u753B\u9762\u8868\u8FBE\u3001\u8282\u594F\u3001\u53D7\u4F17\u4E0E\u4E92\u52A8\u4EAE\u70B9\uFF0C\u5E76\u7ED9\u51FA\u53EF\u590D\u7528\u7684\u521B\u4F5C\u5EFA\u8BAE\u3002 @\u89C6\u9891" : detail?.contentType === "image" ? "\u8BF7\u8BFB\u53D6\u5F53\u524D\u5C0F\u7EA2\u4E66\u56FE\u6587 Markdown\uFF0C\u5206\u6790\u9009\u9898\u3001\u6587\u6848\u3001\u56FE\u7247\u8868\u8FBE\u3001\u5185\u5BB9\u7ED3\u6784\u3001\u53D7\u4F17\u4E0E\u4E92\u52A8\u4EAE\u70B9\uFF0C\u5E76\u7ED9\u51FA\u53EF\u590D\u7528\u7684\u521B\u4F5C\u5EFA\u8BAE\u3002 @\u56FE\u6587" : "\u8BF7\u8BFB\u53D6\u5F53\u524D\u5C0F\u7EA2\u4E66\u56FE\u6587 Markdown\uFF0C\u57FA\u4E8E\u6B63\u6587\u3001\u56FE\u7247\u548C\u5A92\u4F53\u6E05\u5355\u5206\u6790\u5185\u5BB9\u7279\u70B9\uFF1B\u4E0D\u8981\u58F0\u79F0\u5DF2\u7ECF\u89C2\u770B\u672A\u4F5C\u4E3A\u804A\u5929\u9644\u4EF6\u63D0\u4F9B\u7684\u5168\u90E8\u5B9E\u51B5\u52A8\u6001\u7247\u6BB5\u3002 @\u56FE\u6587";
  const viewModel = {
    schemaVersion: 1,
    contentState: data.availability === "loading" ? "loading" : "ready",
    site: "xhs",
    platform: "xhs",
    module: "xhs-current-note",
    pageType: "content",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: title,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "content",
      entityId: data.noteId
    },
    scope: {
      entityKey,
      datasetKey: data.noteId,
      pageKey: data.pageInstanceId,
      cacheKey: `xhs:current-note:${data.noteId}`
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "replace-resources",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: ready ? { composerEnabled: true } : data.availability === "loading" ? void 0 : { composerEnabled: false, composerDisabledReason: status?.message ?? "\u5F53\u524D\u7B14\u8BB0\u6682\u4E0D\u53EF\u7528\u3002" },
    resources,
    card: {
      title: "\u5C0F\u7EA2\u4E66\u7B14\u8BB0",
      info: detail ? {
        goods: {
          name: title,
          image: detail.coverUrl ? { url: detail.coverUrl, alt: `${title}\u5C01\u9762` } : void 0,
          meta: [
            detail.authorName ? { id: "author", label: "\u535A\u4E3B", value: detail.authorName } : null,
            compactDateLabel(detail.createTimeMs) ? { id: "date", label: "\u65E5\u671F", value: compactDateLabel(detail.createTimeMs) } : null,
            detail.contentType === "video" && durationLabel(detail.durationSeconds) ? { id: "duration", label: "\u65F6\u957F", value: durationLabel(detail.durationSeconds) } : null
          ].filter((item) => Boolean(item))
        }
      } : void 0,
      sections
    },
    suggestions: ready && resource ? [
      {
        id: "analyze-xhs-current-note",
        label: suggestionLabel,
        prompt: suggestionPrompt,
        requiredResources: [{ resourceId: resource.id }]
      },
      ...commentsResource ? [{
        id: "analyze-xhs-current-note-comments",
        label: "\u5206\u6790\u8BC4\u8BBA",
        prompt: `\u8BF7\u7ED3\u5408\u5F53\u524D\u5C0F\u7EA2\u4E66\u4F5C\u54C1\u5185\u5BB9\u548C\u8BC4\u8BBA\uFF0C\u5206\u6790\u8BC4\u8BBA\u53CD\u9988\u3001\u4E3B\u8981\u89C2\u70B9\u3001\u60C5\u7EEA\u3001\u4E89\u8BAE\u70B9\u3001\u7528\u6237\u5173\u6CE8\u70B9\u4EE5\u53CA\u4F5C\u54C1\u5185\u5BB9\u4E0E\u8BC4\u8BBA\u53CD\u9988\u4E4B\u95F4\u7684\u5173\u7CFB\u3002 @${resourceLabel} @\u8BC4\u8BBA`,
        requiredResources: [{ resourceId: resource.id }, { resourceId: commentsResource.id }]
      }] : []
    ] : [],
    references: ready && resource ? [
      {
        token: resourceLabel,
        label: resourceLabel,
        resourceId: resource.id,
        description: detail?.contentType === "video" ? "\u5F15\u7528\u5F53\u524D\u89C6\u9891\uFF1B\u672A\u4E0B\u8F7D\u65F6\u81EA\u52A8\u751F\u6210" : "\u5F15\u7528\u5F53\u524D\u56FE\u6587 Markdown\uFF1B\u672A\u4E0B\u8F7D\u65F6\u81EA\u52A8\u751F\u6210\u5B8C\u6574\u5A92\u4F53\u8D44\u6599"
      },
      ...commentsResource ? [{
        token: "\u8BC4\u8BBA",
        label: "\u8BC4\u8BBA",
        resourceId: commentsResource.id,
        description: "\u5F15\u7528\u5F53\u524D\u4F5C\u54C1\u8BC4\u8BBA Markdown\uFF1B\u672A\u4E0B\u8F7D\u65F6\u81EA\u52A8\u8BFB\u53D6\u5E76\u4FDD\u5B58"
      }] : []
    ] : [],
    message: detail ? noteMessage(detail, page, input.url) : status?.message ?? "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u7B14\u8BB0\u3002"
  };
  return { data, viewModel };
}

// packages/xhs/xhs/current-note/passive-observation.ts
var XHS_CURRENT_NOTE_PAGE_STATE_OBSERVATION = {
  id: "xhs-current-note-page-state",
  mode: "poll",
  lifecycle: "sidepanel",
  intervalMs: 1e3,
  runImmediately: true
};
var xhsCurrentNoteObservations = [XHS_CURRENT_NOTE_PAGE_STATE_OBSERVATION];
async function readXhsCurrentNotePage(context) {
  return context.eval(XHS_CURRENT_NOTE_PROBE_JS).catch(() => null);
}
function baseData3(page) {
  return { noteId: page.noteId, pageInstanceId: page.pageInstanceId, availability: "loading" };
}
function readUrlSignature(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
async function readXhsCurrentNoteData(context, page, force = false) {
  const route = xhsCurrentNoteRoute(context.url);
  const initial = baseData3(page);
  if (!route || route.noteId !== page.noteId) return initial;
  if (page.loginRequired) {
    return writeXhsCurrentNoteState(context.tabId, { ...initial, availability: "login-required" });
  }
  if (page.unavailable) {
    return writeXhsCurrentNoteState(context.tabId, { ...initial, availability: "unavailable" });
  }
  if (!page.surface) return writeXhsCurrentNoteState(context.tabId, initial);
  const previous = readXhsCurrentNoteState(context.tabId, page.pageInstanceId, page.noteId);
  const currentReadUrlSignature = readUrlSignature(context.url);
  if (!force && previous && ["ready", "unsupported"].includes(previous.availability)) {
    return previous.detail ? writeXhsCurrentNoteState(context.tabId, { ...previous, detail: { ...previous.detail, sourceUrl: context.url } }) : previous;
  }
  const sameReadUrl = previous?.readUrlSignature === currentReadUrlSignature;
  const allowFetch = !sameReadUrl || previous?.availability !== "verification-required" && (previous?.readAttempts ?? 0) < 2;
  const raw = await context.eval(buildXhsCurrentNoteReadJs(context.url, route.noteId, allowFetch)).catch(() => null);
  const parsed = parseXhsCurrentNoteFetchResult(raw, route.noteId, context.url);
  if (!parsed.ok) {
    if (!allowFetch && previous) return previous;
    return writeXhsCurrentNoteState(context.tabId, {
      ...initial,
      availability: parsed.code === "NOTE_VERIFICATION_REQUIRED" ? "verification-required" : "read-failed",
      readError: parsed.code,
      readAttempts: sameReadUrl ? (previous?.readAttempts ?? 0) + 1 : 1,
      readUrlSignature: currentReadUrlSignature
    });
  }
  return writeXhsCurrentNoteState(context.tabId, {
    ...initial,
    availability: parsed.detail.contentType === "unsupported" ? "unsupported" : "ready",
    detail: parsed.detail
  });
}
async function observeXhsCurrentNote(context) {
  if (context.event.mode !== "poll") return null;
  const page = await readXhsCurrentNotePage(context);
  if (!page?.noteId || !page.pageInstanceId) return null;
  const data = await readXhsCurrentNoteData(context, page);
  return buildXhsCurrentNoteResult({ data, page, url: context.url, title: context.title });
}

// packages/xhs/xhs/current-note/index.ts
var xhsCurrentNotePage = {
  id: "builtin:xhs-current-note",
  match: matchXhsCurrentNote,
  observations: () => xhsCurrentNoteObservations,
  observe: observeXhsCurrentNote,
  automationActions: {
    [XHS_CURRENT_NOTE_PREPARE_CAPABILITY]: prepareXhsResourceAutomation(XHS_CURRENT_NOTE_PREPARE_CAPABILITY, () => xhsCurrentNotePage),
    [XHS_CURRENT_NOTE_PREPARE_COMMENTS_CAPABILITY]: prepareXhsResourceAutomation(XHS_CURRENT_NOTE_PREPARE_COMMENTS_CAPABILITY, () => xhsCurrentNotePage)
  },
  actions: {
    [XHS_CURRENT_NOTE_PREPARE_CAPABILITY]: runXhsCurrentNoteAction,
    [XHS_CURRENT_NOTE_CANCEL_CAPABILITY]: runXhsCurrentNoteAction,
    [XHS_CURRENT_NOTE_PREPARE_COMMENTS_CAPABILITY]: runXhsCurrentNoteCommentAction,
    [XHS_CURRENT_NOTE_CANCEL_COMMENTS_CAPABILITY]: runXhsCurrentNoteCommentAction
  },
  async extract(context) {
    let page = await readXhsCurrentNotePage(context);
    if (!page?.noteId || !page.pageInstanceId) return null;
    if (!page.surface && !page.loginRequired && !page.unavailable) {
      await context.sleep(300);
      const refreshed = await readXhsCurrentNotePage(context);
      if (refreshed?.noteId === page.noteId && refreshed.pageInstanceId === page.pageInstanceId) page = refreshed;
    }
    const data = await readXhsCurrentNoteData(context, page, true);
    return buildXhsCurrentNoteResult({ data, page, url: context.url, title: context.title });
  }
};

// packages/xhs/xhs/manifest.ts
var xhsPlatformManifest = {
  schemaVersion: 1,
  packageId: "xhs",
  displayName: "\u5C0F\u7EA2\u4E66",
  version: "0.0.14",
  clientVersion: {
    stable: "3.0.24",
    preview: "3.0.23"
  },
  platform: "xhs",
  sites: ["xhs"],
  pages: [
    {
      id: "builtin:xhs-current-note",
      path: "current-note",
      type: "content",
      docs: "docs/xhs/xhs/current-note.md"
    },
    {
      id: "builtin:xhs-creator-profile",
      path: "creator-profile",
      type: "creator",
      docs: "docs/xhs/xhs/creator-profile.md"
    },
    {
      id: "builtin:xhs-search",
      path: "search",
      type: "search",
      docs: "docs/xhs/xhs/search.md"
    }
  ]
};

// packages/xhs/xhs/navigation.ts
function resolveXhsSidePanelNavigation(previousUrl, url) {
  const nextCurrentNote = xhsCurrentNoteRoute(url);
  if (nextCurrentNote) {
    const previousCurrentNote = xhsCurrentNoteRoute(previousUrl);
    if (!previousCurrentNote || previousCurrentNote.noteId !== nextCurrentNote.noteId) {
      return { openable: true, action: "reload" };
    }
    return {
      openable: true,
      action: previousCurrentNote.surface === nextCurrentNote.surface ? "keep" : "update"
    };
  }
  const nextCreator = xhsCreatorRoute(url);
  if (nextCreator) {
    if (!nextCreator.openable) return { openable: false };
    const previousCreator = xhsCreatorRoute(previousUrl);
    return {
      openable: true,
      action: previousCreator?.openable && previousCreator.userId === nextCreator.userId ? "keep" : "reload"
    };
  }
  const nextSearch = xhsSearchRoute(url);
  if (!nextSearch) return { openable: false };
  const previousSearch = xhsSearchRoute(previousUrl);
  return {
    openable: true,
    action: previousSearch?.keyword === nextSearch.keyword ? "keep" : "reload"
  };
}

// packages/xhs/xhs/search/action-handler.ts
var import_plugins5 = require("@dabi/plugins");

// packages/xhs/xhs/search/page-actions.ts
var XHS_SEARCH_SCROLL_JS = String.raw`(async () => {
  const visible = (element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden'
      && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0;
  };
  const selectors = [
    '.feeds-container .note-item',
    '.search-layout .note-item',
    '.feeds-container section',
  ];
  const itemsFor = () => {
    for (const selector of selectors) {
      const items = Array.from(document.querySelectorAll(selector)).filter(visible);
      if (items.length) return items;
    }
    return [];
  };
  const items = itemsFor();
  const target = items[items.length - 1];
  if (!target || typeof target.scrollIntoView !== 'function') {
    return { ok: false, error: 'SEARCH_LIST_NOT_FOUND' };
  }
  const marker = target.getAttribute('data-note-id')
    || target.getAttribute('data-id')
    || target.id
    || String(items.length);
  target.scrollIntoView({ behavior: 'smooth', block: 'end' });
  await new Promise((resolve) => setTimeout(resolve, 1000));
  const latestItems = itemsFor();
  const latestTarget = latestItems[latestItems.length - 1];
  const latestMarker = latestTarget?.getAttribute('data-note-id')
    || latestTarget?.getAttribute('data-id')
    || latestTarget?.id
    || String(latestItems.length);
  return {
    ok: true,
    advanced: Boolean(latestTarget && (latestTarget !== target || latestMarker !== marker)),
    marker,
    latestMarker,
    url: location.href,
  };
})()`;

// packages/xhs/xhs/search/filter-controls.ts
var import_plugins4 = require("@dabi/plugins");
function buildXhsFilterControlsProbe(group = "", option = "") {
  return `(() => {
    const scope = ${XHS_SEARCH_SCOPE_PROBE_JS};
    const search = document.getElementById('app')?.__vue_app__?.config?.globalProperties?.$pinia?.state?.value?.search;
    const visible = element => {
      if (!element || element.closest('[aria-hidden="true"], [inert]')) return false;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      for (let e = element; e; e = e.parentElement) {
        const style = getComputedStyle(e);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity || 1) < 0.1) return false;
      }
      return true;
    };
    const selector = element => {
      if (!element) return undefined;
      const parts = [];
      for (let e = element; e && e !== document.documentElement; e = e.parentElement) {
        const same = [...(e.parentElement?.children || [])].filter(item => item.tagName === e.tagName);
        parts.unshift(e.tagName.toLowerCase() + ':nth-of-type(' + (same.indexOf(e) + 1) + ')');
      }
      return 'html > ' + parts.join(' > ');
    };
    const unique = elements => elements.length === 1 ? selector(elements[0]) : undefined;
    const groups = [...document.querySelectorAll('.filter-panel .filters')].filter(element =>
      visible(element) && element.querySelector(':scope > span')?.textContent.trim() === ${JSON.stringify(group)});
    const options = groups.flatMap(element => [...element.querySelectorAll('.tags')]).filter(element =>
      visible(element) && element.textContent.trim() === ${JSON.stringify(option)});
    const selected = {};
    const params = search?.filterParams;
    if (Array.isArray(params)) for (const entry of params) if (entry?.type && Array.isArray(entry.tags) && entry.tags.length === 1) selected[entry.type] = entry.tags[0];
    const context = search?.searchContext || {};
    return JSON.parse(JSON.stringify({
      scope, selected, state: search?.state, channel: search?.currentSearchType,
      request: { keyword: context.keyword, page: context.page, sort: context.sort, noteType: context.noteType,
        filters: context.filters, searchId: context.searchId, publishTime: context.publishTime,
        searchRange: context.searchRange, positionDistance: context.positionDistance,
        keywordCategory: context.keywordCategory, tagSearch: context.tagSearch, category: context.category },
      trigger: unique([...document.querySelectorAll('.filter')].filter(visible)),
      option: unique(options), allTab: unique([...document.querySelectorAll('#all')].filter(visible)),
    }));
  })()`;
}
var XhsSearchFilterError = class extends Error {
  constructor(message, errorCode) {
    super(message);
    this.errorCode = errorCode;
  }
};
function failure(message, errorCode = "SEARCH_FILTER_SWITCH_FAILED") {
  throw new XhsSearchFilterError(message, errorCode);
}
function checkScope(scope, payload) {
  if (scope?.loginRequired) failure("\u8BF7\u5148\u5728\u5C0F\u7EA2\u4E66\u9875\u9762\u767B\u5F55\u540E\u91CD\u65B0\u53D6\u6570\u3002", "LOGIN_REQUIRED");
  if (!scope || scope.keyword !== payload.keyword || scope.pageInstanceId !== payload.pageInstanceId || scope.selectedTab !== "note") {
    failure("\u641C\u7D22\u9875\u9762\u6216\u5173\u952E\u8BCD\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\u3002", "SEARCH_SCOPE_CHANGED");
  }
}
function requestFor(controls) {
  return parseXhsSearchRequest({
    requestUrl: "https://so.xiaohongshu.com/api/sns/web/v2/search/notes",
    postData: JSON.stringify(controls.request)
  });
}
function pageForXhsRequestedFilters(page) {
  return page.path === "search_result" && page.selectedNoteType === "all" ? { ...page, selectedNoteType: null } : page;
}
async function applyXhsSearchFilters(context, payload, signal) {
  const pause = (ms) => new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, ms);
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) {
      signal.removeEventListener("abort", abort);
      abort();
    }
  });
  const read = async (label = "", option = "") => {
    signal.throwIfAborted();
    const controls2 = await import_plugins4.browser.eval(buildXhsFilterControlsProbe(label, option));
    checkScope(controls2?.scope, payload);
    return controls2;
  };
  const wait = async (accept) => {
    let stable = false;
    for (let attempt = 0; attempt < 60; attempt += 1) {
      const controls2 = await read();
      const accepted = controls2.state === "success" && accept(controls2);
      if (accepted && stable) return controls2;
      stable = accepted;
      await pause(250);
    }
    return failure("\u641C\u7D22\u6761\u4EF6\u5C1A\u672A\u751F\u6548\uFF0C\u672C\u6B21\u672A\u5BFC\u51FA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u64CD\u4F5C\u3002", "SEARCH_FILTER_NOT_APPLIED");
  };
  let controls = await wait((item) => Boolean(requestFor(item)));
  if (controls.channel !== "all") {
    if (!controls.allTab) failure("\u5F53\u524D\u641C\u7D22\u9875\u9762\u6682\u4E0D\u652F\u6301\u81EA\u52A8\u5207\u6362\u7B14\u8BB0\u5206\u7C7B\u3002");
    await import_plugins4.browser.click({ selector: controls.allTab, text: "\u5168\u90E8" });
    controls = await wait((item) => item.channel === "all");
  }
  for (const { key, type, label } of XHS_SEARCH_FILTER_GROUPS) {
    const desired = payload.requestedFilters[key];
    const tag = XHS_SEARCH_FILTER_OPTIONS[key][desired];
    if (controls.selected[type] === tag) continue;
    controls = await read();
    if (!controls.trigger) failure("\u5F53\u524D\u641C\u7D22\u7B5B\u9009\u5165\u53E3\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u64CD\u4F5C\u3002");
    await (0, import_plugins4.runAutomationScript)({
      id: "__inline:xhs-search-open-filters",
      platform: "xhs",
      name: "\u9009\u62E9\u641C\u7D22\u6761\u4EF6",
      steps: [{ action: "hover", description: "\u5C55\u5F00\u641C\u7D22\u7B5B\u9009", target: { selector: controls.trigger } }]
    }, {}, { signal, onProgress: () => {
    } });
    let target = await read(label, desired);
    for (let attempt = 0; !target.option && attempt < 8; attempt += 1) {
      await pause(100);
      target = await read(label, desired);
    }
    if (!target.option) failure(`\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u7528\u7684\u201C${label}\uFF1A${desired}\u201D\u9009\u9879\uFF0C\u8BF7\u67E5\u770B\u641C\u7D22\u7B5B\u9009\u3002`);
    await import_plugins4.browser.click({ selector: target.option, text: desired });
    controls = await wait((item) => item.selected[type] === tag);
  }
  await wait((item) => requestFor(item)?.apiScope === payload.apiScope);
  signal.throwIfAborted();
  const page = await import_plugins4.browser.eval(XHS_SEARCH_PROBE_JS);
  checkScope(page, payload);
  const snapshot = page.rawSearchSource === "pinia" ? parseXhsSearchStoreSnapshot(page.rawSearch) : null;
  if (!snapshot || snapshot.request.apiScope !== payload.apiScope) {
    failure("\u641C\u7D22\u7ED3\u679C\u4E0E\u6240\u9009\u6761\u4EF6\u4E0D\u4E00\u81F4\uFF0C\u672C\u6B21\u672A\u5BFC\u51FA\u3002", "SEARCH_FILTER_NOT_APPLIED");
  }
  deleteXhsSearchState(context.tabId, payload.pageInstanceId);
  const state = hydratePendingXhsSearchState(context, pageForXhsRequestedFilters(page));
  if (!state || state.apiScope !== payload.apiScope) failure("\u6240\u9009\u6761\u4EF6\u7684\u641C\u7D22\u7ED3\u679C\u5C1A\u672A\u5C31\u7EEA\uFF0C\u672C\u6B21\u672A\u5BFC\u51FA\u3002");
}

// packages/xhs/xhs/search/action-handler.ts
var activeDownloadsByTab3 = /* @__PURE__ */ new Map();
function record13(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString4(value) {
  return typeof value === "string" ? value.trim() : "";
}
function parsePayload2(value) {
  const raw = record13(value);
  const limit = Math.floor(Number(raw?.limit));
  const keyword = cleanString4(raw?.keyword);
  const pageInstanceId = cleanString4(raw?.pageInstanceId);
  const apiScope = cleanString4(raw?.apiScope);
  if (!raw || limit <= 0 || limit > 100 || !keyword || !pageInstanceId || !apiScope) return null;
  let requestedFilters;
  if (raw.requestedFilters !== void 0) {
    try {
      requestedFilters = parseXhsSearchFilters(raw.requestedFilters);
    } catch {
      return null;
    }
    if (raw.syncPageState !== true || planXhsSearchFilters(keyword, requestedFilters).apiScope !== apiScope) return null;
  }
  return {
    limit,
    keyword,
    pageInstanceId,
    apiScope,
    filterSummary: cleanString4(raw.filterSummary),
    ...raw.syncPageState === true ? { syncPageState: true } : {},
    ...requestedFilters ? { requestedFilters } : {}
  };
}
function throwIfCancelled3(signal) {
  if (!signal.aborted) return;
  const error = new Error("\u52A8\u4F5C\u5DF2\u53D6\u6D88");
  error.errorCode = "ACTION_CANCELLED";
  throw error;
}
function waitForDownload3(ms, signal) {
  throwIfCancelled3(signal);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      try {
        throwIfCancelled3(signal);
      } catch (error) {
        reject(error);
      }
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
function safeName3(value, fallback) {
  const cleaned = value.replace(/[\\/:*?"<>|\r\n]+/gu, " ").replace(/\s+/gu, " ").trim();
  return (cleaned || fallback).slice(0, 72);
}
function fileStem3(value, fallback) {
  const compact = value.replace(/[^\p{Script=Han}A-Za-z0-9]+/gu, "");
  const fallbackCompact = fallback.replace(/[^\p{Script=Han}A-Za-z0-9]+/gu, "");
  return (compact || fallbackCompact || "\u7B14\u8BB0").slice(0, 72);
}
function dateStamp2(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function xhsSearchOutputPath(payload, date = /* @__PURE__ */ new Date()) {
  return `\u5C0F\u7EA2\u4E66/\u641C\u7D22-${safeName3(payload.keyword, "\u5173\u952E\u8BCD")}-${dateStamp2(date)}`;
}
function xhsSearchCsvFileName(payload) {
  return `\u7B14\u8BB0\u4FE1\u606F-${xhsSearchStableHash(payload.apiScope)}`;
}
function fileNameFromPath3(value) {
  return value.split(/[\\/]/u).pop() || value;
}
function parentDirectory3(value) {
  const normalized = value.replace(/[\\/]+$/u, "");
  const separator = Math.max(normalized.lastIndexOf("/"), normalized.lastIndexOf("\\"));
  return separator > 0 ? normalized.slice(0, separator) : "";
}
function markdownCodeSpan3(value) {
  const longestFence = Math.max(0, ...Array.from(value.matchAll(/`+/gu), (match) => match[0].length));
  const fence = "`".repeat(longestFence + 1);
  const content = value.startsWith("`") || value.endsWith("`") ? ` ${value} ` : value;
  return `${fence}${content}${fence}`;
}
async function currentPage5(payload) {
  try {
    const page = await (0, import_plugins5.evalPage)(XHS_SEARCH_PROBE_JS);
    return payload.requestedFilters && page ? pageForXhsRequestedFilters(page) : page;
  } catch {
    return null;
  }
}
function validateCurrentPage3(payload, page) {
  if (!page?.keyword) return { errorCode: "SEARCH_PAGE_NOT_READY", error: "\u65E0\u6CD5\u786E\u8BA4\u5F53\u524D\u5C0F\u7EA2\u4E66\u641C\u7D22\u9875\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u70B9\u51FB" };
  if (page.loginRequired) return { errorCode: "LOGIN_REQUIRED", error: "\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u767B\u5F55\u5C0F\u7EA2\u4E66" };
  if (page.keyword !== payload.keyword || page.pageInstanceId !== payload.pageInstanceId) {
    return { errorCode: "SEARCH_SCOPE_CHANGED", error: "\u9875\u9762\u5DF2\u7ECF\u5237\u65B0\u6216\u5207\u6362\u641C\u7D22\u8BCD\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" };
  }
  if (!isXhsSearchNotesSurface(page)) {
    return {
      errorCode: "SEARCH_TAB_CHANGED",
      error: page.path === "search_result" ? "\u5F53\u524D\u5DF2\u5207\u6362\u5230\u4E0D\u652F\u6301\u7684\u5206\u7C7B\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" : "\u5F53\u524D\u5DF2\u7ECF\u79BB\u5F00\u201C\u7B14\u8BB0\u201D\u9875\u7B7E\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62"
    };
  }
  if (page.path === "search_result" && page.selectedNoteType != null && xhsSearchApiScopeNoteType(payload.apiScope) !== page.selectedNoteType) {
    return { errorCode: "SEARCH_FILTER_CHANGED", error: "\u5F53\u524D\u5DF2\u5207\u6362\u201C\u5168\u90E8 / \u56FE\u6587 / \u89C6\u9891\u201D\u5206\u7C7B\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" };
  }
  return null;
}
function stateMatchesPayload2(state, payload) {
  return state?.keyword === payload.keyword && state.pageInstanceId === payload.pageInstanceId && state.apiScope === payload.apiScope;
}
async function validateCurrentScope(context, payload) {
  const page = await currentPage5(payload);
  const pageError = validateCurrentPage3(payload, page);
  if (pageError) return pageError;
  if (payload.syncPageState && page) {
    const syncError = syncXhsSearchDownloadState(context, page, payload);
    if (syncError) return syncError;
  }
  const state = readXhsSearchState(context.tabId, payload.pageInstanceId);
  if (!state) return { errorCode: "SEARCH_DATA_NOT_READY", error: "\u5F53\u524D\u641C\u7D22\u63A5\u53E3\u6570\u636E\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u64CD\u4F5C" };
  return stateMatchesPayload2(state, payload) ? null : { errorCode: "SEARCH_FILTER_CHANGED", error: "\u5F53\u524D\u641C\u7D22\u7B5B\u9009\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C" };
}
function stateMarker2(state, payload) {
  if (!stateMatchesPayload2(state, payload)) return "";
  return JSON.stringify([
    state.hasMore,
    state.items.map((item) => item.noteId),
    state.pages?.map((page) => [
      page.page,
      page.throughPage ?? page.page,
      page.hasMore,
      page.items.map((item) => item.noteId)
    ]) ?? []
  ]);
}
async function waitForStateChange2(context, payload, previousMarker, signal) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    throwIfCancelled3(signal);
    if (payload.syncPageState) {
      const scopeError = await validateCurrentScope(context, payload);
      if (scopeError) return { state: null, ...scopeError };
    }
    const state = readXhsSearchState(context.tabId, payload.pageInstanceId);
    if (stateMarker2(state, payload) !== previousMarker) return { state };
    await waitForDownload3(250, signal);
  }
  return { state: readXhsSearchState(context.tabId, payload.pageInstanceId) };
}
async function collectXhsSearchNotes(context, payload, signal) {
  const scopeError = await validateCurrentScope(context, payload);
  if (scopeError) return { items: [], ...scopeError };
  let state = readXhsSearchState(context.tabId, payload.pageInstanceId);
  let items = [...state.items];
  let hasMore = state.hasMore;
  let noProgress = 0;
  let scrollAttempts = 0;
  while (items.length < payload.limit && hasMore !== false && noProgress < 3 && scrollAttempts < 80) {
    throwIfCancelled3(signal);
    const currentScopeError = await validateCurrentScope(context, payload);
    if (currentScopeError) return { items: [], ...currentScopeError };
    if (items.slice(0, payload.limit).some((item) => item.type === "unsupported")) {
      return { items: [], errorCode: "SEARCH_NOTE_TYPE_UNSUPPORTED", error: "\u5F53\u524D\u7ED3\u679C\u4E2D\u51FA\u73B0\u672A\u9A8C\u8BC1\u7684\u7B14\u8BB0\u7C7B\u578B\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
    }
    const before = items.length;
    const marker = stateMarker2(state, payload);
    const scroll = await import_plugins5.browser.eval(XHS_SEARCH_SCROLL_JS).then(record13).catch(() => null);
    scrollAttempts += 1;
    if (scroll?.ok !== true) return { items: [], errorCode: "SEARCH_LIST_NOT_FOUND", error: "\u6CA1\u6709\u627E\u5230\u5F53\u524D\u641C\u7D22\u7ED3\u679C\u5217\u8868\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
    const changed = await waitForStateChange2(context, payload, marker, signal);
    if (changed.error) return { items: [], errorCode: changed.errorCode, error: changed.error };
    state = changed.state;
    if (!stateMatchesPayload2(state, payload)) {
      return { items: [], errorCode: "SEARCH_SCOPE_CHANGED", error: "\u5904\u7406\u8FC7\u7A0B\u4E2D\u641C\u7D22\u6570\u636E\u8303\u56F4\u53D1\u751F\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
    }
    items = [...state.items];
    hasMore = state.hasMore;
    noProgress = items.length > before ? 0 : scroll.advanced === true ? noProgress : noProgress + 1;
    (0, import_plugins5.updateActionStatus)({
      phase: "running",
      progress: XHS_SEARCH_DOWNLOAD_INITIAL_PROGRESS,
      message: `\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u641C\u7D22\u7ED3\u679C\uFF0C\u5DF2\u53D6\u5F97 ${Math.min(items.length, payload.limit)} \u6761`
    });
  }
  const selected = items.slice(0, payload.limit);
  if (selected.some((item) => item.type === "unsupported")) {
    return { items: [], errorCode: "SEARCH_NOTE_TYPE_UNSUPPORTED", error: "\u5F53\u524D\u7ED3\u679C\u4E2D\u51FA\u73B0\u672A\u9A8C\u8BC1\u7684\u7B14\u8BB0\u7C7B\u578B\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
  }
  if (selected.length < payload.limit && hasMore !== false) {
    return {
      items: [],
      errorCode: "SEARCH_DATA_INCOMPLETE",
      error: `\u641C\u7D22\u63A5\u53E3\u53EA\u53D6\u5F97 ${selected.length} \u6761\uFF0C\u4F46\u4ECD\u58F0\u79F0\u6709\u66F4\u591A\u7ED3\u679C\uFF0C\u672A\u8FBE\u5230\u672C\u6B21\u8981\u6C42\u7684 ${payload.limit} \u6761\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62`
    };
  }
  return { items: selected };
}
function detailErrorDiagnostic(value) {
  const message = value instanceof Error ? value.message : typeof value === "string" ? value : "";
  return message.replace(/https?:\/\/[^\s"'<>]+/giu, "[url]").replace(/[A-Za-z0-9+/_=-]{32,}/gu, "[redacted]").slice(0, 240);
}
async function readNoteDetail2(summary, sequence) {
  const startedAt = Date.now();
  const facts = { sequence, noteId: summary.noteId, title: summary.title, listType: summary.type };
  let result;
  try {
    result = record13(await (0, import_plugins5.evalPage)(buildXhsNoteDetailFetchJs(summary.noteUrl, summary.noteId)));
  } catch (error) {
    logXhsSearchDiagnostic("download.note-detail.failed", {
      ...facts,
      stage: "evaluate",
      elapsedMs: Date.now() - startedAt,
      error: detailErrorDiagnostic(error)
    }, { level: "warn" });
    return { detail: null, verificationRequired: false };
  }
  const detail = result?.ok === true ? normalizeXhsNoteDetail(result.note, summary) : null;
  if (!detail || detail.type === "unsupported") {
    logXhsSearchDiagnostic("download.note-detail.failed", {
      ...facts,
      stage: result?.ok === true ? "normalize" : "fetch-or-parse",
      elapsedMs: Date.now() - startedAt,
      status: typeof result?.status === "number" ? result.status : null,
      error: detailErrorDiagnostic(result?.error),
      rawType: record13(result?.note)?.type ?? null,
      imageCount: detail?.images.length ?? null,
      hasVideo: Boolean(detail?.videoUrl)
    }, { level: "warn" });
  }
  return { detail, verificationRequired: result?.error === "NOTE_VERIFICATION_REQUIRED" };
}
async function saveVideoNote2(detail, sequence, path) {
  const fileName = `${String(sequence).padStart(3, "0")}_${fileStem3(detail.title || detail.description, detail.noteId)}.mp4`;
  if (!detail.videoUrl) return failedMediaOutcome(detail, sequence, fileName);
  try {
    const result = await (0, import_plugins5.saveVideos)({
      id: `xhs-search-${detail.noteId}`,
      path,
      items: [{ url: detail.videoUrl, kind: "mp4", title: detail.title || detail.description, cover: detail.coverUrl, filename: fileName }]
    });
    const saved = result.saved[0];
    return {
      summary: detail,
      detail,
      sequence,
      fileName: saved?.path ? fileNameFromPath3(saved.path) : fileName,
      path: saved?.path ?? "",
      dataDir: result.dataDir ?? "",
      outputFiles: saved?.path ? [saved.path] : [],
      fileIds: [],
      imageFailed: 0
    };
  } catch {
    return failedMediaOutcome(detail, sequence, fileName);
  }
}
function failedMediaOutcome(detail, sequence, fileName = "") {
  return {
    summary: detail,
    detail,
    sequence,
    fileName,
    path: "",
    dataDir: "",
    outputFiles: [],
    fileIds: [],
    imageFailed: detail.images.length
  };
}
async function saveOneImage2(detail, imageIndex, path, signal) {
  const image = detail.images[imageIndex];
  const fileName = `\u56FE\u7247_${String(imageIndex + 1).padStart(2, "0")}`;
  const title = `${detail.title || detail.noteId} \u56FE\u7247 ${imageIndex + 1}`;
  for (const url of image.urls) {
    throwIfCancelled3(signal);
    const result = await (0, import_plugins5.saveImages)({ mode: "files", path, items: [{ url, fileName, title }] }).catch(() => null);
    throwIfCancelled3(signal);
    const saved = result?.saved[0];
    if (saved?.path) return { path: saved.path, ...saved.fileId ? { fileId: saved.fileId } : {} };
  }
  if (image.urls[0]) {
    await waitForDownload3(300, signal);
    const result = await (0, import_plugins5.saveImages)({ mode: "files", path, items: [{ url: image.urls[0], fileName, title }] }).catch(() => null);
    throwIfCancelled3(signal);
    const saved = result?.saved[0];
    if (saved?.path) return { path: saved.path, ...saved.fileId ? { fileId: saved.fileId } : {} };
  }
  return null;
}
async function saveImageNote2(detail, sequence, rootPath, signal) {
  const folderName = `${String(sequence).padStart(3, "0")}_${fileStem3(detail.title || detail.description, detail.noteId)}`;
  const path = `${rootPath}/${folderName}`;
  const savedImages = [];
  for (let index = 0; index < detail.images.length; index += 1) {
    const saved = await saveOneImage2(detail, index, path, signal);
    if (saved) savedImages.push(saved);
  }
  throwIfCancelled3(signal);
  const savedImagePaths = savedImages.map((file) => file.path);
  const markdown = await (0, import_plugins5.saveMarkdown)({
    path,
    fileName: "\u7B14\u8BB0",
    markdown: buildXhsNoteMarkdown(detail, savedImagePaths)
  }).catch(() => ({ ok: false, saved: [], dataDir: void 0, message: "Markdown \u4FDD\u5B58\u5931\u8D25" }));
  throwIfCancelled3(signal);
  const markdownFile = markdown.saved[0];
  return {
    summary: detail,
    detail,
    sequence,
    fileName: markdownFile?.path ? fileNameFromPath3(markdownFile.path) : "\u7B14\u8BB0.md",
    path: markdownFile?.path ?? "",
    dataDir: parentDirectory3(markdown.dataDir || parentDirectory3(savedImagePaths[0] ?? "")),
    outputFiles: [...savedImagePaths, ...markdown.saved.map((file) => file.path)],
    fileIds: [...savedImages, ...markdown.saved].map((file) => file.fileId).filter((id) => Boolean(id)),
    imageFailed: Math.max(0, detail.images.length - savedImagePaths.length)
  };
}
async function saveNotesInOrder2(context, items, path, payload, signal) {
  const outcomes = [];
  for (let index = 0; index < items.length; index += 1) {
    throwIfCancelled3(signal);
    const scopeError2 = await validateCurrentScope(context, payload);
    if (scopeError2) return { outcomes, error: scopeError2 };
    const summary = items[index];
    (0, import_plugins5.updateActionStatus)({
      phase: "running",
      progress: Math.round(XHS_SEARCH_DOWNLOAD_INITIAL_PROGRESS + index / items.length * (100 - XHS_SEARCH_DOWNLOAD_INITIAL_PROGRESS)),
      message: `\u6B63\u5728\u8BFB\u53D6\u5E76\u4E0B\u8F7D\u7B14\u8BB0 ${index + 1}/${items.length}`
    });
    const { detail, verificationRequired } = await readNoteDetail2(summary, index + 1);
    throwIfCancelled3(signal);
    if (!detail || detail.type === "unsupported") {
      return {
        outcomes,
        error: verificationRequired ? { errorCode: "VERIFICATION_REQUIRED", error: `\u8BFB\u53D6\u7B2C ${index + 1} \u6761\u7B14\u8BB0\u65F6\u9700\u8981\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u5C0F\u7EA2\u4E66\u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\u540E\u91CD\u65B0\u4E0B\u8F7D\u3002\u672C\u6B21\u672A\u751F\u6210\u6C47\u603B\u8868\u3002` } : { errorCode: "NOTE_DETAIL_READ_FAILED", error: `\u7B2C ${index + 1} \u6761\u7B14\u8BB0\u8BE6\u60C5\u8BFB\u53D6\u5931\u8D25\uFF0C\u672C\u6B21\u4E0D\u751F\u6210 CSV\uFF0C\u4E5F\u4E0D\u767B\u8BB0\u5B8C\u6210\u7F13\u5B58` }
      };
    }
    const outcome = detail.type === "video" ? await saveVideoNote2(detail, index + 1, path) : await saveImageNote2(detail, index + 1, path, signal);
    throwIfCancelled3(signal);
    outcomes.push(outcome);
    if (index < items.length - 1) await waitForDownload3(xhsNoteDownloadIntervalMs(), signal);
  }
  const scopeError = await validateCurrentScope(context, payload);
  return scopeError ? { outcomes, error: scopeError } : { outcomes };
}
function formatTime3(milliseconds) {
  return milliseconds == null ? "" : new Date(milliseconds).toLocaleString("zh-CN", { hour12: false });
}
function notesCsv2(payload, outcomes) {
  const columns = [
    ["sequence", "\u5E8F\u53F7", "integer"],
    ["noteId", "\u7B14\u8BB0 ID", "text"],
    ["type", "\u7B14\u8BB0\u7C7B\u578B", "text"],
    ["title", "\u6807\u9898", "text"],
    ["description", "\u7B14\u8BB0\u6B63\u6587", "text"],
    ["authorName", "\u4F5C\u8005\u6635\u79F0", "text"],
    ["createTime", "\u53D1\u5E03\u65F6\u95F4", "text"],
    ["likedCount", "\u70B9\u8D5E\u6570", "integer"],
    ["commentCount", "\u8BC4\u8BBA\u6570", "integer"],
    ["collectedCount", "\u6536\u85CF\u6570", "integer"],
    ["shareCount", "\u5206\u4EAB\u6570", "integer"],
    ["duration", "\u89C6\u9891\u65F6\u957F\uFF08\u79D2\uFF09", "number"],
    ["imageCount", "\u56FE\u7247\u6570", "integer"],
    ["tags", "\u8BDD\u9898", "text"],
    ["noteUrl", "\u7B14\u8BB0\u94FE\u63A5", "text"],
    ["fileName", "\u672C\u5730\u6587\u4EF6\u540D", "text"],
    ["downloadPath", "\u672C\u5730\u4FDD\u5B58\u8DEF\u5F84", "text"],
    ["keyword", "\u641C\u7D22\u5173\u952E\u8BCD", "text"],
    ["filters", "\u641C\u7D22\u7B5B\u9009", "text"]
  ].map(([key, header, format]) => ({ key, header, format }));
  return {
    fileName: xhsSearchCsvFileName(payload),
    columns,
    rows: outcomes.map((outcome) => ({
      sequence: outcome.sequence,
      noteId: outcome.summary.noteId,
      type: outcome.detail.type === "video" ? "\u89C6\u9891" : "\u56FE\u6587",
      title: outcome.detail.title,
      description: outcome.detail.description,
      authorName: outcome.detail.authorName,
      createTime: formatTime3(outcome.detail.createTimeMs),
      likedCount: outcome.detail.likedCount ?? "",
      commentCount: outcome.detail.commentCount ?? "",
      collectedCount: outcome.detail.collectedCount ?? "",
      shareCount: outcome.detail.shareCount ?? "",
      duration: outcome.detail.durationSeconds ?? "",
      imageCount: outcome.detail.images.length,
      tags: outcome.detail.tags.join("\u3001"),
      noteUrl: outcome.summary.noteUrl,
      fileName: outcome.path ? outcome.fileName : "",
      downloadPath: outcome.path,
      keyword: payload.keyword,
      filters: payload.filterSummary
    }))
  };
}
function referenceMarkdown2(payload, dataDir, csvFile) {
  return [
    "- @\u7B14\u8BB0\u4FE1\u606F\uFF1A\u5F53\u524D\u641C\u7D22\u7ED3\u679C\u7684\u6700\u7EC8 CSV \u5DF2\u751F\u6210\u3002",
    `  - \u5173\u952E\u8BCD\uFF1A${payload.keyword}`,
    ...payload.filterSummary ? [`  - \u5F53\u524D\u7B5B\u9009\uFF1A${payload.filterSummary}`] : [],
    `  - \u4FDD\u5B58\u76EE\u5F55\uFF1A${markdownCodeSpan3(dataDir)}`,
    `  - \u660E\u7EC6\u5217\u8868\uFF1A${markdownCodeSpan3(csvFile)}`
  ].join("\n");
}
async function downloadNotes2(context, payload, signal) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  (0, import_plugins5.updateActionStatus)({ phase: "running", progress: XHS_SEARCH_DOWNLOAD_INITIAL_PROGRESS, message: `\u6B63\u5728\u83B7\u53D6\u524D ${payload.limit} \u6761\u7B14\u8BB0` });
  const route = xhsSearchRoute(context.url);
  if (route && route.keyword !== payload.keyword) {
    return { status: "error", runId, errorCode: "SEARCH_SCOPE_CHANGED", message: "\u9875\u9762\u641C\u7D22\u8BCD\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62" };
  }
  if (payload.requestedFilters) {
    (0, import_plugins5.updateActionStatus)({ phase: "running", progress: XHS_SEARCH_DOWNLOAD_INITIAL_PROGRESS, message: "\u6B63\u5728\u9009\u62E9\u641C\u7D22\u6761\u4EF6\u5E76\u7B49\u5F85\u7ED3\u679C\u66F4\u65B0" });
    try {
      await applyXhsSearchFilters(context, { ...payload, requestedFilters: payload.requestedFilters }, signal);
    } catch (error) {
      throwIfCancelled3(signal);
      const code = error instanceof XhsSearchFilterError ? error.errorCode : "";
      return {
        status: "error",
        runId,
        errorCode: code || "SEARCH_FILTER_SWITCH_FAILED",
        message: code && error instanceof Error ? error.message : "\u641C\u7D22\u6761\u4EF6\u672A\u80FD\u5B8C\u6210\u5207\u6362\uFF0C\u672C\u6B21\u672A\u5BFC\u51FA\uFF0C\u8BF7\u67E5\u770B\u5C0F\u7EA2\u4E66\u9875\u9762\u3002"
      };
    }
  }
  const collected = await collectXhsSearchNotes(context, payload, signal);
  if (collected.error) return { status: "error", runId, errorCode: collected.errorCode ?? "SEARCH_NOTES_FAILED", message: collected.error };
  if (!collected.items.length) return { status: "error", runId, errorCode: "NO_RESULTS", message: "\u5F53\u524D\u6CA1\u6709\u53D6\u5F97\u53EF\u4E0B\u8F7D\u7684\u516C\u5F00\u7B14\u8BB0" };
  const path = xhsSearchOutputPath(payload);
  const savedNotes = await saveNotesInOrder2(context, collected.items, path, payload, signal);
  if (savedNotes.error) return { status: "error", runId, errorCode: savedNotes.error.errorCode, message: savedNotes.error.error };
  throwIfCancelled3(signal);
  const csv = await (0, import_plugins5.saveCSV)({
    path,
    tables: [notesCsv2(payload, savedNotes.outcomes)],
    resourceCacheKey: XHS_SEARCH_NOTES_RESOURCE_CACHE_KEY
  }).catch(() => ({ ok: false, saved: [], dataDir: void 0, message: "CSV \u751F\u6210\u5931\u8D25" }));
  throwIfCancelled3(signal);
  const csvFile = csv.saved[0];
  if (!csv.ok || !csvFile) {
    return { status: "error", runId, errorCode: "NOTES_INDEX_SAVE_FAILED", message: "\u7B14\u8BB0\u4FE1\u606F CSV \u751F\u6210\u5931\u8D25" };
  }
  const mediaFiles = savedNotes.outcomes.flatMap((outcome) => outcome.outputFiles);
  const mediaFailed = savedNotes.outcomes.filter((outcome) => !outcome.path).length;
  const imageFailed = savedNotes.outcomes.reduce((total, outcome) => total + outcome.imageFailed, 0);
  const dataDir = parentDirectory3(csvFile.path);
  return {
    status: "done",
    runId,
    progress: 100,
    count: savedNotes.outcomes.length - mediaFailed,
    collectedCount: savedNotes.outcomes.length,
    outputFiles: [csvFile.path, ...mediaFiles],
    dataDir,
    fileIds: [csvFile.fileId, ...savedNotes.outcomes.flatMap((outcome) => outcome.fileIds)].filter(Boolean),
    message: [
      `\u5B9E\u9645\u53D6\u5F97 ${savedNotes.outcomes.length} \u6761\u7B14\u8BB0`,
      `\u7B14\u8BB0\u6587\u4EF6\u6210\u529F ${savedNotes.outcomes.length - mediaFailed} \u6761`,
      `\u5931\u8D25 ${mediaFailed} \u6761`,
      imageFailed ? `\u56FE\u7247\u5931\u8D25 ${imageFailed} \u5F20` : "",
      "CSV \u5DF2\u751F\u6210"
    ].filter(Boolean).join("\uFF1B"),
    context: {
      plannedCount: payload.limit,
      actualCount: savedNotes.outcomes.length,
      successCount: savedNotes.outcomes.length - mediaFailed,
      failedCount: mediaFailed,
      imageFailedCount: imageFailed,
      // @笔记信息只附加最终 CSV，不把图片、视频或单篇 Markdown 批量附加到聊天。
      referenceOutputFiles: [csvFile.path],
      referenceMarkdown: referenceMarkdown2(payload, dataDir, csvFile.path),
      persistReferenceResult: true,
      referenceResourceCacheKey: XHS_SEARCH_NOTES_RESOURCE_CACHE_KEY
    }
  };
}
var runXhsSearchAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === XHS_SEARCH_CANCEL_NOTES_CAPABILITY) {
    if (!context.tabId) return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u4E0B\u8F7D\u7684\u5C0F\u7EA2\u4E66\u9875\u9762" };
    const active = activeDownloadsByTab3.get(context.tabId);
    if (!active) return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u4E0B\u8F7D\u4EFB\u52A1\u5DF2\u7ECF\u7ED3\u675F" };
    active.controller.abort();
    await active.finished;
    return { status: "done", runId };
  }
  if (context.capability !== XHS_SEARCH_DOWNLOAD_NOTES_CAPABILITY) {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5C0F\u7EA2\u4E66\u641C\u7D22\u52A8\u4F5C" };
  }
  const payload = parsePayload2(context.payload);
  if (!payload) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u4E0B\u8F7D\u6761\u6570\u6216\u5F53\u524D\u641C\u7D22\u4FE1\u606F\u65E0\u6548" };
  if (!context.tabId) return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u8981\u4E0B\u8F7D\u7684\u5C0F\u7EA2\u4E66\u9875\u9762" };
  if (activeDownloadsByTab3.has(context.tabId)) {
    return { status: "error", runId, errorCode: "ACTION_ALREADY_RUNNING", message: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u9875\u9762\u5DF2\u6709\u4E0B\u8F7D\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C" };
  }
  const controller = new AbortController();
  let finish;
  const finished = new Promise((resolve) => {
    finish = resolve;
  });
  activeDownloadsByTab3.set(context.tabId, { controller, finished });
  try {
    return await downloadNotes2(context, payload, controller.signal);
  } catch (error) {
    if (controller.signal.aborted) return { status: "error", runId, errorCode: "ACTION_CANCELLED", message: "\u52A8\u4F5C\u5DF2\u53D6\u6D88" };
    throw error;
  } finally {
    const active = activeDownloadsByTab3.get(context.tabId);
    if (active?.controller === controller) activeDownloadsByTab3.delete(context.tabId);
    finish();
  }
};

// packages/xhs/xhs/search/index.ts
var XHS_SEARCH_INITIAL_RESPONSE_GRACE_MS = 300;
var XHS_SEARCH_PINIA_RETRY_MS = 3e3;
function pendingData(page) {
  return {
    keyword: page.keyword,
    pageInstanceId: page.pageInstanceId,
    availability: "pending",
    items: [],
    hasMore: null
  };
}
var xhsSearchPage = {
  id: "builtin:xhs-search",
  match: matchXhsSearch,
  observations: () => {
    logXhsSearchDiagnostic("observations.registered", {
      pageModuleId: "builtin:xhs-search",
      observations: xhsSearchObservations.map((observation) => ({
        id: observation.id,
        mode: observation.mode,
        lifecycle: observation.lifecycle
      }))
    }, { dedupeKey: "builtin:xhs-search" });
    return xhsSearchObservations;
  },
  observe: observeXhsSearch,
  automationActions: {
    [XHS_SEARCH_DOWNLOAD_NOTES_CAPABILITY]: prepareXhsResourceAutomation(XHS_SEARCH_DOWNLOAD_NOTES_CAPABILITY, () => xhsSearchPage, true)
  },
  actions: {
    [XHS_SEARCH_DOWNLOAD_NOTES_CAPABILITY]: runXhsSearchAction,
    [XHS_SEARCH_CANCEL_NOTES_CAPABILITY]: runXhsSearchAction
  },
  async extract(context) {
    const route = xhsSearchRoute(context.url);
    let page = await context.eval(XHS_SEARCH_PROBE_JS).catch(() => null);
    if (!route || !page?.keyword || route.keyword !== page.keyword) {
      logXhsSearchDiagnostic("extract.rejected", {
        tabId: context.tabId,
        pageUrl: xhsSearchRequestUrlFacts(context.url),
        reason: !route ? "route-not-matched" : !page?.keyword ? "page-probe-no-keyword" : "url-probe-keyword-mismatch",
        routeKeyword: route?.keyword ?? null,
        probeKeyword: page?.keyword ?? null,
        selectedTab: page?.selectedTab ?? null
      }, { level: "warn", dedupeKey: `tab:${context.tabId ?? "none"}` });
      return null;
    }
    if (page.loginRequired) {
      deleteXhsSearchState(context.tabId, context.tabId == null ? page.pageInstanceId : void 0);
      logXhsSearchDiagnostic("extract.snapshot", {
        tabId: context.tabId,
        path: route.path,
        keyword: route.keyword,
        ignoredUrlQueryKeys: xhsSearchRequestUrlFacts(context.url).queryKeys.filter((key) => key !== "keyword"),
        selectedTab: page.selectedTab,
        availability: "pending",
        result: "login-required"
      }, { dedupeKey: `tab:${context.tabId ?? page.pageInstanceId}` });
      return buildXhsSearchResult({ data: pendingData(page), page, url: context.url, title: context.title });
    }
    let current = hydratePendingXhsSearchState(context, page);
    if (!current || current.keyword !== page.keyword) {
      current = writeXhsSearchState(context.tabId, page.pageInstanceId, pendingData(page));
    }
    if (current.availability === "pending") {
      await context.sleep(XHS_SEARCH_INITIAL_RESPONSE_GRACE_MS);
      const refreshed = readXhsSearchState(context.tabId, page.pageInstanceId);
      if (refreshed?.keyword === page.keyword) current = refreshed;
    }
    if (current.availability === "pending") {
      await context.sleep(XHS_SEARCH_PINIA_RETRY_MS - XHS_SEARCH_INITIAL_RESPONSE_GRACE_MS);
      const delayed = readXhsSearchState(context.tabId, page.pageInstanceId);
      if (delayed?.keyword === page.keyword && delayed.availability !== "pending") {
        current = delayed;
      } else {
        const retriedPage = await context.eval(XHS_SEARCH_PROBE_JS).catch(() => null);
        const samePage = retriedPage?.pageInstanceId === page.pageInstanceId;
        const sameKeyword = retriedPage?.keyword === page.keyword;
        if (retriedPage && samePage && sameKeyword && !retriedPage.loginRequired) {
          page = retriedPage;
          const hydrated = hydratePendingXhsSearchState(context, page);
          if (hydrated?.keyword === page.keyword) current = hydrated;
        }
      }
    }
    logXhsSearchDiagnostic("extract.snapshot", {
      tabId: context.tabId,
      path: route.path,
      keyword: route.keyword,
      ignoredUrlQueryKeys: xhsSearchRequestUrlFacts(context.url).queryKeys.filter((key) => key !== "keyword"),
      selectedTab: page.selectedTab,
      storeSource: page.rawSearchSource ?? null,
      availability: current.availability,
      itemCount: current.items.length,
      hasMore: current.hasMore,
      apiScope: current.apiScope ?? null
    }, { dedupeKey: `tab:${context.tabId ?? page.pageInstanceId}` });
    return buildXhsSearchResult({ data: current, page, url: context.url, title: context.title });
  }
};

// packages/xhs/xhs/search/browser-results.ts
function pageUrl(raw) {
  try {
    const url = new URL(raw);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}
function identifyLink(href) {
  const url = pageUrl(href);
  if (!url || !url.hostname.endsWith(".xiaohongshu.com")) return null;
  const id = url.pathname.match(/\/(?:explore|discovery\/item|search_result)\/([a-zA-Z0-9_-]+)/)?.[1];
  return id ? { id, rank: 2 } : null;
}
var xhsBrowserSearchResults = {
  id: "xiaohongshu",
  kind: "note",
  match(raw) {
    const url = pageUrl(raw);
    return Boolean(url && url.hostname.endsWith(".xiaohongshu.com") && /(?:search_result|search\/result)/.test(url.pathname.toLowerCase()));
  },
  selectors: {
    anchor: [
      'section.note-item a[href*="/explore/"]',
      '[class*="note-item"] a[href*="/explore/"]',
      '[class*="noteItem"] a[href*="/explore/"]',
      'a[href*="/explore/"]',
      'a[href*="/discovery/item/"]',
      // Search cards keep a hidden /explore/ link; cover and title use this route.
      'a[href*="/search_result/"]'
    ].join(","),
    card: 'section.note-item,[class*="note-item"],[class*="noteItem"],[data-note-id]',
    title: '.title,[class*="title"],[class*="Title"]'
  },
  identifyLink,
  matchesClickTarget(canonicalHref, clickTargetHref) {
    const canonical = identifyLink(canonicalHref), target = identifyLink(clickTargetHref);
    return Boolean(canonical && target && canonical.id === target.id);
  },
  matchesDestination(expectedHref, actualUrl) {
    const expected = identifyLink(expectedHref), actual = identifyLink(actualUrl);
    return Boolean(expected && actual && expected.id === actual.id);
  }
};

// packages/xhs/xhs/index.ts
var xhsPlatformPackage = {
  manifest: xhsPlatformManifest,
  pages: [xhsCurrentNotePage, xhsCreatorProfilePage, xhsSearchPage],
  automations: xhsAutomations,
  searchResults: [xhsBrowserSearchResults],
  canOpenSidePanel({ url }) {
    const currentNote = xhsCurrentNoteRoute(url);
    if (currentNote) return { openable: currentNote.openable };
    const creator = xhsCreatorRoute(url);
    if (creator) return { openable: creator.openable };
    return { openable: Boolean(xhsSearchRoute(url)) };
  },
  resolveSidePanelNavigation({ previousUrl, url }) {
    return resolveXhsSidePanelNavigation(previousUrl, url);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  xhsCreatorProfilePage,
  xhsCurrentNotePage,
  xhsPlatformPackage,
  xhsSearchPage
});
