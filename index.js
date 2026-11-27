/**
 * ============================================================
 *  CHEST GAME - BOT DISCORD & APPLICATION WEB OFFICIELLE
 *  Version 2.0 (Prêt pour Render & Certification Discord)
 * ============================================================
 *  Fonctionnalités :
 *  - Bot Discord complet (discord.js v14)
 *  - 20 langues intégrales avec système de fallback
 *  - Système de monétisation & licences (CHEST-XXXX-XXXX)
 *  - Persistance SQLite via better-sqlite3 (compatible Render Disk)
 *  - Migration automatique de data.json et lang.json
 *  - Panel Web (OAuth2 Discord, Dashboard client, Panel Admin)
 *  - Activation manuelle d'un serveur par ID directement depuis le panel admin
 *  - Pages légales (/terms et /privacy) pour la certification Discord
 *  - 100% sécurisé par variables d'environnement (.env)
 * ============================================================
 */

require('dotenv').config();
const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    Events, 
    PermissionsBitField, 
    REST, 
    Routes, 
    ActivityType, 
    version 
} = require('discord.js');
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const cors = require('cors');
const path = require('path');
const db = require('./database');

// ============================================================
//  CONFIGURATION & SECRETS
// ============================================================
const TOKEN = process.env.DISCORD_TOKEN || process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const PORT = process.env.PORT || 3000;
const REDIRECT_URI = process.env.REDIRECT_URI || `http://localhost:${PORT}/auth/callback`;
const SESSION_SECRET = process.env.SESSION_SECRET || 'chest_game_super_secret_session_key_2026';
const OWNER_ID = process.env.OWNER_ID || '1492209605210673262';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// Liste des IDs autorisés pour l'administration (supporte OWNER_ID et propriétaires d'origine)
const OWNER_IDS = [OWNER_ID, '969903970275430461', '1076126408432160778'];

function isOwner(userId) {
    if (!userId) return false;
    return OWNER_IDS.includes(userId) || userId === OWNER_ID;
}

// ============================================================
//  SYSTÈME DE LANGUES (20 LANGUES INTÉGRALES)
// ============================================================
const LANGUAGES = {
    en: 'English',
    zh: '普通话 (Mandarin)',
    hi: 'हिन्दी (Hindi)',
    es: 'Español (Spanish)',
    fr: 'Français (French)',
    ar: 'العربية (Arabic)',
    bn: 'বাংলা (Bengali)',
    pt: 'Português (Portuguese)',
    ru: 'Русский (Russian)',
    ur: 'اردو (Urdu)',
    id: 'Bahasa Indonesia (Indonesian)',
    de: 'Deutsch (German)',
    ja: '日本語 (Japanese)',
    pcm: 'Nigerian Pidgin',
    mr: 'मराठी (Marathi)',
    te: 'తెలుగు (Telugu)',
    tr: 'Türkçe (Turkish)',
    ta: 'தமிழ் (Tamil)',
    yue: '廣東話 (Cantonese)',
    vi: 'Tiếng Việt (Vietnamese)'
};

const TRANSLATIONS = {
    "en": {
        "name": "English",
        "admin_only": "❌ You must be an administrator to use this command.",
        "game_created_private": "🔒 Game Created & Started!",
        "game_created_desc": "The game has been created and is **active immediately**!",
        "game_id": "🆔 Game ID",
        "secret_word": "🔐 Secret Word",
        "main_hint": "💡 Main Hint",
        "reward": "🎁 Reward",
        "duration": "⏰ Duration",
        "max_attempts": "❌ {author}, you've exceeded the maximum attempts for this game!",
        "unlimited": "Unlimited",
        "channel": "📡 Channel",
        "one_win_only": "⚠️ One Win Only",
        "one_win_desc": "Game will auto-delete when won!",
        "image": "🖼️ Image",
        "view_image": "[View image]",
        "only_you": "CHEST GAME - Only you can see this",
        "game_started": "🎮 New CHEST GAME Started!",
        "hint_label": "**💡 Hint:**",
        "word_length": "📏 Word Length",
        "letters": "letters",
        "ends": "⏰ Ends",
        "winner_be_first": "Be the first to find the secret word!",
        "first_wins": "CHEST GAME - First correct answer wins!",
        "game_started_public": "🆕 **{user}** started a new CHEST GAME! Find the secret word to win!",
        "no_hint": "No hint provided",
        "no_reward": "No reward",
        "hint_only_admin": "❌ Only administrators can give hints.",
        "no_active_games": "❌ No active games in this channel.",
        "new_hint": "🔍 New Hint!",
        "hint_type": "ℹ️ Hint Type",
        "random_hardcoded": "Random hint",
        "custom_hint": "Custom hint",
        "total_hints": "📊 Total Hints Available",
        "hint_count": "{count} total hints",
        "price_title": "💰 The Price for the bot!",
        "price_desc": "Here are all the rewards you can win in CHEST GAME!",
        "how_to_win": "🎮 How to get rewards?",
        "how_to_win_desc": "Make a ticket to buy!",
        "powered_by": "CHEST GAME - Powered by RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - Bot Status",
        "active_total": "🎮 Active Games (Total)",
        "active_channel": "🎮 Active Games (This Channel)",
        "completed_games": "🏆 Completed Games",
        "winners_count": "🏆 Winners",
        "attempts_count": "📝 Attempts",
        "servers_count": "🌐 Servers",
        "no_games": "❌ No CHEST GAMES in this channel.",
        "games_title": "🎮 CHEST GAMES in <#{channel}>",
        "active_label": "🟢 Active ({count})",
        "completed_label": "✅ Completed ({count})",
        "inactive_label": "🔴 Inactive ({count})",
        "finished": "Finished",
        "none": "None",
        "and_more": "... and {count} more",
        "no_winners_game": "❌ No winners for game `{id}`",
        "no_winners": "❌ No winners yet.",
        "winners_title": "🏆 CHEST GAME - Winners",
        "help_title": "🤖 CHEST GAME - Commands",
        "help_desc": "Here are all available commands for CHEST GAME",
        "admin_commands": "🛠️ Admin Commands",
        "admin_list": "`/creategame` - Create and start a CHEST GAME\n`/hint [text]` - Get random hint or custom text\n`/status` - Bot status\n`/language [code]` - Change bot language",
        "public_commands": "📊 Public Commands",
        "public_list": "`/price` - Show all prices and rewards\n`/games` - List CHEST GAMES in this channel\n`/winners` - Show winners\n`/help` - This help menu",
        "how_to_play": "🎮 How to Play",
        "how_to_play_desc": "Send the secret word in the channel where the CHEST GAME was created!",
        "prefix_commands": "📝 Prefix Commands",
        "prefix_list": "`!help` - Same as /help",
        "lang_only_admin": "❌ Only administrators can change the language.",
        "lang_current": "🌐 Current language: **{lang}**",
        "lang_set": "✅ Language set to **{lang}**!",
        "lang_invalid": "❌ Invalid language code.",
        "lang_available": "Available languages: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "Usage: `/language en` or `/language fr`",
        "congratulations": "🎉 Congratulations! 🎉",
        "found_word": "**{author}** found the secret word!",
        "word": "📝 Word",
        "total_wins": "🏅 Total Wins",
        "game_id_label": "🏆 Game ID",
        "status_completed": "✅ Status",
        "game_completed": "**Game Completed!** 🎯",
        "victory_reply": "🎉 **{author}** won **{reward}**! The game is now closed! 👏",
        "auto_closed": "CHEST GAME - Game automatically closed",
        "game_not_found": "❌ Game `{id}` not found.",
        "no_active_channel": "❌ No active games in this channel.",
        "invalid_image": "❌ The file must be an image (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} letters",
        "bot_ping": "🏓 Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 Bot restarted successfully!",
        "hint_length": "📏 {count} letters",
        "hint_starts": "🔤 Starts with **{letter}**",
        "hint_ends": "🔚 Ends with **{letter}**",
        "hint_vowels": "🔊 {count} vowel(s)",
        "hint_consonants": "🔇 {count} consonant(s)",
        "hint_unique": "📊 {count} unique letter(s)",
        "hint_double": "🔄 {text} double letters",
        "hint_vowel_pos": "📍 First vowel at position **{pos}**",
        "hint_middle": "🎯 Middle letter: **{letter}**",
        "hint_rhymes": "📌 Rhymes with **{text}**",
        "hint_characters": "🔎 {count} characters total",
        "contains": "Contains",
        "no_double": "No",
        "not_activated": "❌ This server has not activated CHEST GAME. Visit our web panel to activate it with a license key: {panelUrl}"
    },
    "zh": {
        "name": "普通话",
        "admin_only": "❌ 您必须是管理员才能使用此命令。",
        "game_created_private": "🔒 游戏已创建并启动！",
        "game_created_desc": "游戏已创建并**立即激活**！",
        "game_id": "🆔 游戏ID",
        "secret_word": "🔐 秘密词",
        "main_hint": "💡 主要提示",
        "reward": "🎁 奖励",
        "duration": "⏰ 持续时间",
        "max_attempts": "❌ {author}，您已超过此游戏的最大尝试次数！",
        "unlimited": "无限",
        "channel": "📡 频道",
        "one_win_only": "⚠️ 只能赢一次",
        "one_win_desc": "获胜后游戏将自动删除！",
        "image": "🖼️ 图片",
        "view_image": "[查看图片]",
        "only_you": "CHEST GAME - 只有您能看到此消息",
        "game_started": "🎮 新的CHEST GAME已开始！",
        "hint_label": "**💡 提示：**",
        "word_length": "📏 单词长度",
        "letters": "个字母",
        "ends": "⏰ 结束时间",
        "winner_be_first": "成为第一个找到秘密词的人！",
        "first_wins": "CHEST GAME - 第一个正确答案获胜！",
        "game_started_public": "🆕 **{user}** 开始了新的CHEST GAME！找到秘密词即可获胜！",
        "no_hint": "未提供提示",
        "no_reward": "无奖励",
        "hint_only_admin": "❌ 只有管理员才能提供提示。",
        "no_active_games": "❌ 此频道中没有活跃的游戏。",
        "new_hint": "🔍 新提示！",
        "hint_type": "ℹ️ 提示类型",
        "random_hardcoded": "随机提示",
        "custom_hint": "自定义提示",
        "total_hints": "📊 可用提示总数",
        "hint_count": "共{count}个提示",
        "price_title": "💰 机器人的价格！",
        "price_desc": "以下是您可以在CHEST GAME中赢取的所有奖励！",
        "how_to_win": "🎮 如何获得奖励？",
        "how_to_win_desc": "创建票证购买！",
        "powered_by": "CHEST GAME - 由 RAFILEVRAI & ZM 提供支持",
        "status_title": "📊 CHEST GAME - 机器人状态",
        "active_total": "🎮 活跃游戏（总计）",
        "active_channel": "🎮 活跃游戏（此频道）",
        "completed_games": "🏆 已完成游戏",
        "winners_count": "🏆 获胜者",
        "attempts_count": "📝 尝试次数",
        "servers_count": "🌐 服务器",
        "no_games": "❌ 此频道中没有CHEST GAME。",
        "games_title": "🎮 <#{channel}> 中的CHEST GAME",
        "active_label": "🟢 活跃 ({count})",
        "completed_label": "✅ 已完成 ({count})",
        "inactive_label": "🔴 不活跃 ({count})",
        "finished": "已完成",
        "none": "无",
        "and_more": "... 还有 {count} 个",
        "no_winners_game": "❌ 游戏 `{id}` 没有获胜者",
        "no_winners": "❌ 还没有获胜者。",
        "winners_title": "🏆 CHEST GAME - 获胜者",
        "help_title": "🤖 CHEST GAME - 命令",
        "help_desc": "以下是CHEST GAME的所有可用命令",
        "admin_commands": "🛠️ 管理员命令",
        "admin_list": "`/creategame` - 创建并开始CHEST GAME\n`/hint [文本]` - 获取随机提示或自定义文本\n`/status` - 机器人状态\n`/language [代码]` - 更改机器人语言",
        "public_commands": "📊 公共命令",
        "public_list": "`/price` - 显示所有价格和奖励\n`/games` - 列出此频道中的CHEST GAME\n`/winners` - 显示获胜者\n`/help` - 此帮助菜单",
        "how_to_play": "🎮 如何玩",
        "how_to_play_desc": "在创建CHEST GAME的频道中发送秘密词！",
        "prefix_commands": "📝 前缀命令",
        "prefix_list": "`!help` - 与 /help 相同",
        "lang_only_admin": "❌ 只有管理员才能更改语言。",
        "lang_current": "🌐 当前语言：**{lang}**",
        "lang_set": "✅ 语言已设置为 **{lang}**！",
        "lang_invalid": "❌ 无效的语言代码。",
        "lang_available": "可用语言：`en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "用法：`/language en` 或 `/language fr`",
        "congratulations": "🎉 恭喜！ 🎉",
        "found_word": "**{author}** 找到了秘密词！",
        "word": "📝 词",
        "total_wins": "🏅 总胜利",
        "game_id_label": "🏆 游戏ID",
        "status_completed": "✅ 状态",
        "game_completed": "**游戏已完成！** 🎯",
        "victory_reply": "🎉 **{author}** 赢得了 **{reward}**！游戏现已结束！ 👏",
        "auto_closed": "CHEST GAME - 游戏自动关闭",
        "game_not_found": "❌ 游戏 `{id}` 未找到。",
        "no_active_channel": "❌ 此频道中没有活跃的游戏。",
        "invalid_image": "❌ 文件必须是图片（jpg， png， gif， webp）。",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} 个字母",
        "bot_ping": "🏓 乒乓！ **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 机器人重启成功！",
        "hint_length": "📏 {count} 个字母",
        "hint_starts": "🔤 以 **{letter}** 开头",
        "hint_ends": "🔚 以 **{letter}** 结尾",
        "hint_vowels": "🔊 {count} 个元音",
        "hint_consonants": "🔇 {count} 个辅音",
        "hint_unique": "📊 {count} 个独特字母",
        "hint_double": "🔄 {text} 双字母",
        "hint_vowel_pos": "📍 第一个元音在位置 **{pos}**",
        "hint_middle": "🎯 中间字母: **{letter}**",
        "hint_rhymes": "📌 与 **{text}** 押韵",
        "hint_characters": "🔎 共 {count} 个字符",
        "contains": "包含",
        "no_double": "不包含",
        "not_activated": "❌ 该服务器尚未激活 CHEST GAME。请访问我们的网页控制面板使用密钥激活：{panelUrl}"
    },
    "hi": {
        "name": "हिन्दी",
        "admin_only": "❌ इस कमांड का उपयोग करने के लिए आपको व्यवस्थापक होना चाहिए।",
        "game_created_private": "🔒 गेम बनाया गया और शुरू किया गया!",
        "game_created_desc": "गेम बनाया गया है और **तुरंत सक्रिय** है!",
        "game_id": "🆔 गेम आईडी",
        "secret_word": "🔐 गुप्त शब्द",
        "main_hint": "💡 मुख्य संकेत",
        "reward": "🎁 पुरस्कार",
        "duration": "⏰ अवधि",
        "max_attempts": "❌ {author}, आपने इस गेम के लिए अधिकतम प्रयास सीमा पार कर ली है!",
        "unlimited": "असीमित",
        "channel": "📡 चैनल",
        "one_win_only": "⚠️ केवल एक जीत",
        "one_win_desc": "जीतने पर गेम स्वचालित रूप से हट जाएगा!",
        "image": "🖼️ छवि",
        "view_image": "[छवि देखें]",
        "only_you": "CHEST GAME - केवल आप ही यह देख सकते हैं",
        "game_started": "🎮 नया CHEST GAME शुरू हुआ!",
        "hint_label": "**💡 संकेत:**",
        "word_length": "📏 शब्द की लंबाई",
        "letters": "अक्षर",
        "ends": "⏰ समाप्त",
        "winner_be_first": "गुप्त शब्द खोजने वाले पहले व्यक्ति बनें!",
        "first_wins": "CHEST GAME - पहला सही उत्तर जीतता है!",
        "game_started_public": "🆕 **{user}** ने एक नया CHEST GAME शुरू किया! जीतने के लिए गुप्त शब्द खोजें!",
        "no_hint": "कोई संकेत नहीं दिया गया",
        "no_reward": "कोई पुरस्कार नहीं",
        "hint_only_admin": "❌ केवल व्यवस्थापक ही संकेत दे सकते हैं।",
        "no_active_games": "❌ इस चैनल में कोई सक्रिय गेम नहीं है।",
        "new_hint": "🔍 नया संकेत!",
        "hint_type": "ℹ️ संकेत प्रकार",
        "random_hardcoded": "यादृच्छिक संकेत",
        "custom_hint": "अनुकूलित संकेत",
        "total_hints": "📊 उपलब्ध संकेतों की कुल संख्या",
        "hint_count": "{count} कुल संकेत",
        "price_title": "💰 बॉट के लिए मूल्य!",
        "price_desc": "CHEST GAME में आप ये सभी पुरस्कार जीत सकते हैं!",
        "how_to_win": "🎮 पुरस्कार कैसे प्राप्त करें?",
        "how_to_win_desc": "खरीदने के लिए टिकट बनाएं!",
        "powered_by": "CHEST GAME - RAFILEVRAI & ZM द्वारा संचालित",
        "status_title": "📊 CHEST GAME - बॉट स्थिति",
        "active_total": "🎮 सक्रिय गेम (कुल)",
        "active_channel": "🎮 सक्रिय गेम (इस चैनल में)",
        "completed_games": "🏆 पूर्ण गेम",
        "winners_count": "🏆 विजेता",
        "attempts_count": "📝 प्रयास",
        "servers_count": "🌐 सर्वर",
        "no_games": "❌ इस चैनल में कोई CHEST GAME नहीं है।",
        "games_title": "🎮 <#{channel}> में CHEST GAME",
        "active_label": "🟢 सक्रिय ({count})",
        "completed_label": "✅ पूर्ण ({count})",
        "inactive_label": "🔴 निष्क्रिय ({count})",
        "finished": "समाप्त",
        "none": "कोई नहीं",
        "and_more": "... और {count} अधिक",
        "no_winners_game": "❌ गेम `{id}` के लिए कोई विजेता नहीं",
        "no_winners": "❌ अभी तक कोई विजेता नहीं।",
        "winners_title": "🏆 CHEST GAME - विजेता",
        "help_title": "🤖 CHEST GAME - कमांड",
        "help_desc": "CHEST GAME के लिए सभी उपलब्ध कमांड यहां हैं",
        "admin_commands": "🛠️ व्यवस्थापक कमांड",
        "admin_list": "`/creategame` - CHEST GAME बनाएं और शुरू करें\n`/hint [पाठ]` - यादृच्छिक संकेत या अनुकूलित पाठ प्राप्त करें\n`/status` - बॉट स्थिति\n`/language [कोड]` - बॉट भाषा बदलें",
        "public_commands": "📊 सार्वजनिक कमांड",
        "public_list": "`/price` - सभी कीमतें और पुरस्कार दिखाएं\n`/games` - इस चैनल में CHEST GAME सूचीबद्ध करें\n`/winners` - विजेता दिखाएं\n`/help` - यह सहायता मेनू",
        "how_to_play": "🎮 कैसे खेलें",
        "how_to_play_desc": "जिस चैनल में CHEST GAME बनाया गया था, उसमें गुप्त शब्द भेजें!",
        "prefix_commands": "📝 उपसर्ग कमांड",
        "prefix_list": "`!help` - /help के समान",
        "lang_only_admin": "❌ केवल व्यवस्थापक ही भाषा बदल सकते हैं।",
        "lang_current": "🌐 वर्तमान भाषा: **{lang}**",
        "lang_set": "✅ भाषा **{lang}** पर सेट की गई!",
        "lang_invalid": "❌ अमान्य भाषा कोड।",
        "lang_available": "उपलब्ध भाषाएं: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "उपयोग: `/language en` या `/language fr`",
        "congratulations": "🎉 बधाई हो! 🎉",
        "found_word": "**{author}** ने गुप्त शब्द खोज लिया!",
        "word": "📝 शब्द",
        "total_wins": "🏅 कुल जीत",
        "game_id_label": "🏆 गेम आईडी",
        "status_completed": "✅ स्थिति",
        "game_completed": "**गेम पूर्ण हुआ!** 🎯",
        "victory_reply": "🎉 **{author}** ने **{reward}** जीता! गेम अब बंद हो गया है! 👏",
        "auto_closed": "CHEST GAME - गेम स्वचालित रूप से बंद हुआ",
        "game_not_found": "❌ गेम `{id}` नहीं मिला।",
        "no_active_channel": "❌ इस चैनल में कोई सक्रिय गेम नहीं है।",
        "invalid_image": "❌ फ़ाइल एक छवि होनी चाहिए (jpg, png, gif, webp)।",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} अक्षर",
        "bot_ping": "🏓 पोंग! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 बॉट सफलतापूर्वक पुनः प्रारंभ हुआ!",
        "hint_length": "📏 {count} अक्षर",
        "hint_starts": "🔤 **{letter}** से शुरू होता है",
        "hint_ends": "🔚 **{letter}** पर समाप्त होता है",
        "hint_vowels": "🔊 {count} स्वर",
        "hint_consonants": "🔇 {count} व्यंजन",
        "hint_unique": "📊 {count} अद्वितीय अक्षर",
        "hint_double": "🔄 {text} दोहरे अक्षर",
        "hint_vowel_pos": "📍 पहला स्वर स्थिति **{pos}** पर",
        "hint_middle": "🎯 बीच का अक्षर: **{letter}**",
        "hint_rhymes": "📌 **{text}** के साथ तुकबंदी",
        "hint_characters": "🔎 कुल {count} अक्षर",
        "contains": "शामिल है",
        "no_double": "शामिल नहीं है",
        "not_activated": "❌ इस सर्वर ने CHEST GAME को सक्रिय नहीं किया है। इसे लाइसेंस कुंजी के साथ सक्रिय करने के लिए हमारे वेब पैनल पर जाएं: {panelUrl}"
    },
    "es": {
        "name": "Español",
        "admin_only": "❌ Debes ser administrador para usar este comando.",
        "game_created_private": "🔒 ¡Juego creado e iniciado!",
        "game_created_desc": "¡El juego ha sido creado y está **activo inmediatamente**!",
        "game_id": "🆔 ID del juego",
        "secret_word": "🔐 Palabra secreta",
        "main_hint": "💡 Pista principal",
        "reward": "🎁 Recompensa",
        "duration": "⏰ Duración",
        "max_attempts": "❌ {author}, ¡has superado el número máximo de intentos para este juego!",
        "unlimited": "Ilimitado",
        "channel": "📡 Canal",
        "one_win_only": "⚠️ Solo una victoria",
        "one_win_desc": "¡El juego se eliminará automáticamente cuando se gane!",
        "image": "🖼️ Imagen",
        "view_image": "[Ver imagen]",
        "only_you": "CHEST GAME - Solo tú puedes ver esto",
        "game_started": "🎮 ¡Nuevo CHEST GAME iniciado!",
        "hint_label": "**💡 Pista:**",
        "word_length": "📏 Longitud de la palabra",
        "letters": "letras",
        "ends": "⏰ Finaliza",
        "winner_be_first": "¡Sé el primero en encontrar la palabra secreta!",
        "first_wins": "CHEST GAME - ¡La primera respuesta correcta gana!",
        "game_started_public": "🆕 **{user}** inició un nuevo CHEST GAME! ¡Encuentra la palabra secreta para ganar!",
        "no_hint": "No se proporcionó pista",
        "no_reward": "Sin recompensa",
        "hint_only_admin": "❌ Solo los administradores pueden dar pistas.",
        "no_active_games": "❌ No hay juegos activos en este canal.",
        "new_hint": "🔍 ¡Nueva pista!",
        "hint_type": "ℹ️ Tipo de pista",
        "random_hardcoded": "Pista aleatoria",
        "custom_hint": "Pista personalizada",
        "total_hints": "📊 Total de pistas disponibles",
        "hint_count": "{count} pistas en total",
        "price_title": "💰 ¡El precio del bot!",
        "price_desc": "¡Aquí están todas las recompensas que puedes ganar en CHEST GAME!",
        "how_to_win": "🎮 ¿Cómo obtener recompensas?",
        "how_to_win_desc": "¡Crea un ticket para comprar!",
        "powered_by": "CHEST GAME - Desarrollado por RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - Estado del bot",
        "active_total": "🎮 Juegos activos (Total)",
        "active_channel": "🎮 Juegos activos (Este canal)",
        "completed_games": "🏆 Juegos completados",
        "winners_count": "🏆 Ganadores",
        "attempts_count": "📝 Intentos",
        "servers_count": "🌐 Servidores",
        "no_games": "❌ No hay CHEST GAMES en este canal.",
        "games_title": "🎮 CHEST GAMES en <#{channel}>",
        "active_label": "🟢 Activos ({count})",
        "completed_label": "✅ Completados ({count})",
        "inactive_label": "🔴 Inactivos ({count})",
        "finished": "Finalizado",
        "none": "Ninguno",
        "and_more": "... y {count} más",
        "no_winners_game": "❌ No hay ganadores para el juego `{id}`",
        "no_winners": "❌ Aún no hay ganadores.",
        "winners_title": "🏆 CHEST GAME - Ganadores",
        "help_title": "🤖 CHEST GAME - Comandos",
        "help_desc": "Aquí están todos los comandos disponibles para CHEST GAME",
        "admin_commands": "🛠️ Comandos de administrador",
        "admin_list": "`/creategame` - Crear e iniciar un CHEST GAME\n`/hint [texto]` - Obtener pista aleatoria o texto personalizado\n`/status` - Estado del bot\n`/language [código]` - Cambiar idioma del bot",
        "public_commands": "📊 Comandos públicos",
        "public_list": "`/price` - Mostrar todos los precios y recompensas\n`/games` - Listar CHEST GAMES en este canal\n`/winners` - Mostrar ganadores\n`/help` - Este menú de ayuda",
        "how_to_play": "🎮 Cómo jugar",
        "how_to_play_desc": "¡Envía la palabra secreta en el canal donde se creó el CHEST GAME!",
        "prefix_commands": "📝 Comandos de prefijo",
        "prefix_list": "`!help` - Igual que /help",
        "lang_only_admin": "❌ Solo los administradores pueden cambiar el idioma.",
        "lang_current": "🌐 Idioma actual: **{lang}**",
        "lang_set": "✅ Idioma cambiado a **{lang}**!",
        "lang_invalid": "❌ Código de idioma inválido.",
        "lang_available": "Idiomas disponibles: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "Uso: `/language en` o `/language fr`",
        "congratulations": "🎉 ¡Felicidades! 🎉",
        "found_word": "**{author}** encontró la palabra secreta!",
        "word": "📝 Palabra",
        "total_wins": "🏅 Victorias totales",
        "game_id_label": "🏆 ID del juego",
        "status_completed": "✅ Estado",
        "game_completed": "**¡Juego completado!** 🎯",
        "victory_reply": "🎉 **{author}** ganó **{reward}**! ¡El juego ahora está cerrado! 👏",
        "auto_closed": "CHEST GAME - Juego cerrado automáticamente",
        "game_not_found": "❌ Juego `{id}` no encontrado.",
        "no_active_channel": "❌ No hay juegos activos en este canal.",
        "invalid_image": "❌ El archivo debe ser una imagen (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} letras",
        "bot_ping": "🏓 ¡Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 ¡Bot reiniciado correctamente!",
        "hint_length": "📏 {count} letras",
        "hint_starts": "🔤 Comienza con **{letter}**",
        "hint_ends": "🔚 Termina con **{letter}**",
        "hint_vowels": "🔊 {count} vocal(es)",
        "hint_consonants": "🔇 {count} consonante(s)",
        "hint_unique": "📊 {count} letra(s) única(s)",
        "hint_double": "🔄 {text} letras dobles",
        "hint_vowel_pos": "📍 Primera vocal en posición **{pos}**",
        "hint_middle": "🎯 Letra del medio: **{letter}**",
        "hint_rhymes": "📌 Rima con **{text}**",
        "hint_characters": "🔎 {count} caracteres en total",
        "contains": "Contiene",
        "no_double": "No contiene",
        "not_activated": "❌ Este servidor no ha activado CHEST GAME. Visita nuestro panel web para activarlo con una clave: {panelUrl}"
    },
    "fr": {
        "name": "Français",
        "admin_only": "❌ Vous devez être administrateur pour utiliser cette commande.",
        "game_created_private": "🔒 Jeu créé et démarré !",
        "game_created_desc": "Le jeu a été créé et est **actif immédiatement** !",
        "game_id": "🆔 ID du jeu",
        "secret_word": "🔐 Mot secret",
        "main_hint": "💡 Indice principal",
        "reward": "🎁 Récompense",
        "duration": "⏰ Durée",
        "max_attempts": "❌ {author}, vous avez dépassé le nombre maximum de tentatives pour ce jeu !",
        "unlimited": "Illimité",
        "channel": "📡 Salon",
        "one_win_only": "⚠️ Une seule victoire",
        "one_win_desc": "Le jeu sera automatiquement supprimé quand il sera gagné !",
        "image": "🖼️ Image",
        "view_image": "[Voir l'image]",
        "only_you": "CHEST GAME - Seul vous voyez ce message",
        "game_started": "🎮 Nouveau CHEST GAME lancé !",
        "hint_label": "**💡 Indice :**",
        "word_length": "📏 Longueur du mot",
        "letters": "lettres",
        "ends": "⏰ Fin",
        "winner_be_first": "Soyez le premier à trouver le mot secret !",
        "first_wins": "CHEST GAME - La première bonne réponse gagne !",
        "game_started_public": "🆕 **{user}** a lancé un nouveau CHEST GAME ! Trouvez le mot secret pour gagner !",
        "no_hint": "Aucun indice fourni",
        "no_reward": "Aucune récompense",
        "hint_only_admin": "❌ Seuls les administrateurs peuvent donner des indices.",
        "no_active_games": "❌ Aucun jeu actif dans ce salon.",
        "new_hint": "🔍 Nouvel indice !",
        "hint_type": "ℹ️ Type d'indice",
        "random_hardcoded": "Indice aléatoire",
        "custom_hint": "Indice personnalisé",
        "total_hints": "📊 Total d'indices disponibles",
        "hint_count": "{count} indices au total",
        "price_title": "💰 Le prix du bot !",
        "price_desc": "Voici toutes les récompenses que vous pouvez gagner dans CHEST GAME !",
        "how_to_win": "🎮 Comment obtenir des récompenses ?",
        "how_to_win_desc": "Créez un ticket pour acheter !",
        "powered_by": "CHEST GAME - Propulsé par RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - Statut du bot",
        "active_total": "🎮 Jeux actifs (Total)",
        "active_channel": "🎮 Jeux actifs (Ce salon)",
        "completed_games": "🏆 Jeux terminés",
        "winners_count": "🏆 Gagnants",
        "attempts_count": "📝 Tentatives",
        "servers_count": "🌐 Serveurs",
        "no_games": "❌ Aucun CHEST GAME dans ce salon.",
        "games_title": "🎮 CHEST GAMES dans <#{channel}>",
        "active_label": "🟢 Actifs ({count})",
        "completed_label": "✅ Terminés ({count})",
        "inactive_label": "🔴 Inactifs ({count})",
        "finished": "Terminé",
        "none": "Aucun",
        "and_more": "... et {count} autres",
        "no_winners_game": "❌ Aucun gagnant pour le jeu `{id}`",
        "no_winners": "❌ Aucun gagnant pour le moment.",
        "winners_title": "🏆 CHEST GAME - Gagnants",
        "help_title": "🤖 CHEST GAME - Commandes",
        "help_desc": "Voici toutes les commandes disponibles pour CHEST GAME",
        "admin_commands": "🛠️ Commandes Admin",
        "admin_list": "`/creategame` - Créer et lancer un CHEST GAME\n`/hint [texte]` - Obtenir un indice aléatoire ou personnalisé\n`/status` - Statut du bot\n`/language [code]` - Changer la langue du bot",
        "public_commands": "📊 Commandes Publiques",
        "public_list": "`/price` - Afficher tous les prix et récompenses\n`/games` - Lister les CHEST GAMES dans ce salon\n`/winners` - Afficher les gagnants\n`/help` - Ce menu d'aide",
        "how_to_play": "🎮 Comment jouer",
        "how_to_play_desc": "Envoyez le mot secret dans le salon où le CHEST GAME a été créé !",
        "prefix_commands": "📝 Commandes préfixe",
        "prefix_list": "`!help` - Identique à /help",
        "lang_only_admin": "❌ Seuls les administrateurs peuvent changer la langue.",
        "lang_current": "🌐 Langue actuelle : **{lang}**",
        "lang_set": "✅ Langue changée en **{lang}** !",
        "lang_invalid": "❌ Code de langue invalide.",
        "lang_available": "Langues disponibles : `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "Utilisation : `/language en` ou `/language fr`",
        "congratulations": "🎉 Félicitations ! 🎉",
        "found_word": "**{author}** a trouvé le mot secret !",
        "word": "📝 Mot",
        "total_wins": "🏅 Victoires totales",
        "game_id_label": "🏆 ID du jeu",
        "status_completed": "✅ Statut",
        "game_completed": "**Jeu terminé !** 🎯",
        "victory_reply": "🎉 **{author}** a gagné **{reward}** ! Le jeu est maintenant terminé ! 👏",
        "auto_closed": "CHEST GAME - Jeu automatiquement fermé",
        "game_not_found": "❌ Jeu `{id}` introuvable.",
        "no_active_channel": "❌ Aucun jeu actif dans ce salon.",
        "invalid_image": "❌ Le fichier doit être une image (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} lettres",
        "bot_ping": "🏓 Pong ! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 Bot redémarré avec succès !",
        "hint_length": "📏 {count} lettres",
        "hint_starts": "🔤 Commence par **{letter}**",
        "hint_ends": "🔚 Fini par **{letter}**",
        "hint_vowels": "🔊 {count} voyelle(s)",
        "hint_consonants": "🔇 {count} consonne(s)",
        "hint_unique": "📊 {count} lettre(s) unique(s)",
        "hint_double": "🔄 {text} lettres doubles",
        "hint_vowel_pos": "📍 Première voyelle en position **{pos}**",
        "hint_middle": "🎯 Lettre du milieu: **{letter}**",
        "hint_rhymes": "📌 Rime avec **{text}**",
        "hint_characters": "🔎 {count} caractères au total",
        "contains": "Contient",
        "no_double": "Ne contient pas",
        "not_activated": "❌ Ce serveur n'a pas activé CHEST GAME. Rendez-vous sur notre panel web pour l'activer avec une clé : {panelUrl}"
    },
    "ar": {
        "name": "العربية",
        "admin_only": "❌ يجب أن تكون مسؤولاً لاستخدام هذا الأمر.",
        "game_created_private": "🔒 تم إنشاء اللعبة وبدءها!",
        "game_created_desc": "تم إنشاء اللعبة وهي **نشطة فوراً**!",
        "game_id": "🆔 معرف اللعبة",
        "secret_word": "🔐 الكلمة السرية",
        "main_hint": "💡 التلميح الرئيسي",
        "reward": "🎁 المكافأة",
        "duration": "⏰ المدة",
        "max_attempts": "❌ {author}، لقد تجاوزت الحد الأقصى للمحاولات لهذه اللعبة!",
        "unlimited": "غير محدود",
        "channel": "📡 القناة",
        "one_win_only": "⚠️ فوز واحد فقط",
        "one_win_desc": "سيتم حذف اللعبة تلقائياً عند الفوز!",
        "image": "🖼️ صورة",
        "view_image": "[عرض الصورة]",
        "only_you": "CHEST GAME - أنت فقط من يمكنه رؤية هذا",
        "game_started": "🎮 بدأت لعبة CHEST GAME جديدة!",
        "hint_label": "**💡 تلميح:**",
        "word_length": "📏 طول الكلمة",
        "letters": "حروف",
        "ends": "⏰ ينتهي",
        "winner_be_first": "كن أول من يجد الكلمة السرية!",
        "first_wins": "CHEST GAME - أول إجابة صحيحة تفوز!",
        "game_started_public": "🆕 **{user}** بدأ لعبة CHEST GAME جديدة! ابحث عن الكلمة السرية للفوز!",
        "no_hint": "لم يتم تقديم تلميح",
        "no_reward": "لا مكافأة",
        "hint_only_admin": "❌ فقط المسؤولون يمكنهم إعطاء تلميحات.",
        "no_active_games": "❌ لا توجد ألعاب نشطة في هذه القناة.",
        "new_hint": "🔍 تلميح جديد!",
        "hint_type": "ℹ️ نوع التلميح",
        "random_hardcoded": "تلميح عشوائي",
        "custom_hint": "تلميح مخصص",
        "total_hints": "📊 إجمالي التلميحات المتاحة",
        "hint_count": "{count} تلميح إجمالي",
        "price_title": "💰 سعر البوت!",
        "price_desc": "إليك جميع المكافآت التي يمكنك الفوز بها في CHEST GAME!",
        "how_to_win": "🎮 كيفية الحصول على المكافآت؟",
        "how_to_win_desc": "أنشئ تذكرة للشراء!",
        "powered_by": "CHEST GAME - بدعم من RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - حالة البوت",
        "active_total": "🎮 الألعاب النشطة (الإجمالي)",
        "active_channel": "🎮 الألعاب النشطة (هذه القناة)",
        "completed_games": "🏆 الألعاب المكتملة",
        "winners_count": "🏆 الفائزون",
        "attempts_count": "📝 المحاولات",
        "servers_count": "🌐 الخوادم",
        "no_games": "❌ لا توجد ألعاب CHEST GAME في هذه القناة.",
        "games_title": "🎮 ألعاب CHEST GAME في <#{channel}>",
        "active_label": "🟢 نشطة ({count})",
        "completed_label": "✅ مكتملة ({count})",
        "inactive_label": "🔴 غير نشطة ({count})",
        "finished": "مكتمل",
        "none": "لا شيء",
        "and_more": "... و {count} أكثر",
        "no_winners_game": "❌ لا يوجد فائزون للعبة `{id}`",
        "no_winners": "❌ لا يوجد فائزون حتى الآن.",
        "winners_title": "🏆 CHEST GAME - الفائزون",
        "help_title": "🤖 CHEST GAME - الأوامر",
        "help_desc": "إليك جميع الأوامر المتاحة لـ CHEST GAME",
        "admin_commands": "🛠️ أوامر المسؤول",
        "admin_list": "`/creategame` - إنشاء وبدء لعبة CHEST GAME\n`/hint [نص]` - الحصول على تلميح عشوائي أو نص مخصص\n`/status` - حالة البوت\n`/language [رمز]` - تغيير لغة البوت",
        "public_commands": "📊 الأوامر العامة",
        "public_list": "`/price` - عرض جميع الأسعار والمكافآت\n`/games` - قائمة ألعاب CHEST GAME في هذه القناة\n`/winners` - عرض الفائزين\n`/help` - قائمة المساعدة هذه",
        "how_to_play": "🎮 كيف تلعب",
        "how_to_play_desc": "أرسل الكلمة السرية في القناة حيث تم إنشاء CHEST GAME!",
        "prefix_commands": "📝 أوامر البادئة",
        "prefix_list": "`!help` - نفس /help",
        "lang_only_admin": "❌ فقط المسؤولون يمكنهم تغيير اللغة.",
        "lang_current": "🌐 اللغة الحالية: **{lang}**",
        "lang_set": "✅ تم تعيين اللغة إلى **{lang}**!",
        "lang_invalid": "❌ رمز لغة غير صالح.",
        "lang_available": "اللغات المتاحة: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "الاستخدام: `/language en` أو `/language fr`",
        "congratulations": "🎉 تهانينا! 🎉",
        "found_word": "**{author}** وجد الكلمة السرية!",
        "word": "📝 كلمة",
        "total_wins": "🏅 إجمالي الانتصارات",
        "game_id_label": "🏆 معرف اللعبة",
        "status_completed": "✅ الحالة",
        "game_completed": "**اكتملت اللعبة!** 🎯",
        "victory_reply": "🎉 **{author}** فاز بـ **{reward}**! اللعبة الآن مغلقة! 👏",
        "auto_closed": "CHEST GAME - تم إغلاق اللعبة تلقائياً",
        "game_not_found": "❌ اللعبة `{id}` غير موجودة.",
        "no_active_channel": "❌ لا توجد ألعاب نشطة في هذه القناة.",
        "invalid_image": "❌ يجب أن يكون الملف صورة (jpg، png، gif، webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} حروف",
        "bot_ping": "🏓 بونغ! **{ping}مللي** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 تم إعادة تشغيل البوت بنجاح!",
        "hint_length": "📏 {count} حروف",
        "hint_starts": "🔤 يبدأ بـ **{letter}**",
        "hint_ends": "🔚 ينتهي بـ **{letter}**",
        "hint_vowels": "🔊 {count} حرف(حروف) علة",
        "hint_consonants": "🔇 {count} حرف(حروف) ساكنة",
        "hint_unique": "📊 {count} حرف(حروف) فريدة",
        "hint_double": "🔄 {text} حروف مزدوجة",
        "hint_vowel_pos": "📍 أول حرف علة في الموضع **{pos}**",
        "hint_middle": "🎯 الحرف الأوسط: **{letter}**",
        "hint_rhymes": "📌 يقاف مع **{text}**",
        "hint_characters": "🔎 {count} حرف إجمالي",
        "contains": "يحتوي",
        "no_double": "لا يحتوي",
        "not_activated": "❌ لم يتم تفعيل CHEST GAME على هذا الخادم. يرجى زيارة لوحة التحكم لتفعيله بمفتاح ترخيص: {panelUrl}"
    },
    "bn": {
        "name": "বাংলা",
        "admin_only": "❌ এই কমান্ডটি ব্যবহার করার জন্য আপনাকে প্রশাসক হতে হবে।",
        "game_created_private": "🔒 খেলা তৈরি ও শুরু হয়েছে!",
        "game_created_desc": "খেলাটি তৈরি করা হয়েছে এবং **অবিলম্বে সক্রিয়**!",
        "game_id": "🆔 গেম আইডি",
        "secret_word": "🔐 গোপন শব্দ",
        "main_hint": "💡 প্রধান ইঙ্গিত",
        "reward": "🎁 পুরষ্কার",
        "duration": "⏰ সময়কাল",
        "max_attempts": "❌ {author}, আপনি এই খেলার জন্য সর্বোচ্চ প্রচেষ্টা অতিক্রম করেছেন!",
        "unlimited": "সীমাহীন",
        "channel": "📡 চ্যানেল",
        "one_win_only": "⚠️ শুধুমাত্র একটি জয়",
        "one_win_desc": "জিতলে খেলাটি স্বয়ংক্রিয়ভাবে মুছে যাবে!",
        "image": "🖼️ ছবি",
        "view_image": "[ছবি দেখুন]",
        "only_you": "CHEST GAME - শুধুমাত্র আপনি এটি দেখতে পাচ্ছেন",
        "game_started": "🎮 নতুন CHEST GAME শুরু হয়েছে!",
        "hint_label": "**💡 ইঙ্গিত:**",
        "word_length": "📏 শব্দের দৈর্ঘ্য",
        "letters": "অক্ষর",
        "ends": "⏰ শেষ হবে",
        "winner_be_first": "গোপন শব্দটি খুঁজে পাওয়া প্রথম ব্যক্তি হন!",
        "first_wins": "CHEST GAME - প্রথম সঠিক উত্তর জয়ী হয়!",
        "game_started_public": "🆕 **{user}** একটি নতুন CHEST GAME শুরু করেছেন! জিততে গোপন শব্দটি খুঁজুন!",
        "no_hint": "কোনো ইঙ্গিত দেওয়া হয়নি",
        "no_reward": "কোনো পুরষ্কার নেই",
        "hint_only_admin": "❌ শুধুমাত্র প্রশাসকরা ইঙ্গিত দিতে পারেন।",
        "no_active_games": "❌ এই চ্যানেলে কোনো সক্রিয় খেলা নেই।",
        "new_hint": "🔍 নতুন ইঙ্গিত!",
        "hint_type": "ℹ️ ইঙ্গিতের ধরণ",
        "random_hardcoded": "এলোমেলো ইঙ্গিত",
        "custom_hint": "কাস্টম ইঙ্গিত",
        "total_hints": "📊 উপলব্ধ মোট ইঙ্গিত",
        "hint_count": "{count} টি মোট ইঙ্গিত",
        "price_title": "💰 বটের জন্য মূল্য!",
        "price_desc": "এখানে CHEST GAME-এ আপনি যে সমস্ত পুরষ্কার জিততে পারেন তা রয়েছে!",
        "how_to_win": "🎮 কীভাবে পুরষ্কার পাবেন?",
        "how_to_win_desc": "কিনতে একটি টিকিট তৈরি করুন!",
        "powered_by": "CHEST GAME - চালিত RAFILEVRAI & ZM দ্বারা",
        "status_title": "📊 CHEST GAME - বট স্ট্যাটাস",
        "active_total": "🎮 সক্রিয় গেম (মোট)",
        "active_channel": "🎮 সক্রিয় গেম (এই চ্যানেল)",
        "completed_games": "🏆 সম্পন্ন গেম",
        "winners_count": "🏆 বিজয়ী",
        "attempts_count": "📝 প্রচেষ্টা",
        "servers_count": "🌐 সার্ভারসমূহ",
        "no_games": "❌ এই চ্যানেলে কোনো CHEST GAME নেই।",
        "games_title": "🎮 <#{channel}>-এ CHEST GAMES",
        "active_label": "🟢 সক্রিয় ({count})",
        "completed_label": "✅ সম্পন্ন ({count})",
        "inactive_label": "🔴 নিষ্ক্রিয় ({count})",
        "finished": "সমাপ্ত",
        "none": "কিছুই নেই",
        "and_more": "... এবং আরও {count} টি",
        "no_winners_game": "❌ `{id}` খেলার জন্য কোনো বিজয়ী নেই",
        "no_winners": "❌ এখনও কোনো বিজয়ী নেই।",
        "winners_title": "🏆 CHEST GAME - বিজয়ীগণ",
        "help_title": "🤖 CHEST GAME - কমান্ডসমূহ",
        "help_desc": "এখানে CHEST GAME-এর সমস্ত উপলব্ধ কমান্ড রয়েছে",
        "admin_commands": "🛠️ অ্যাডমিন কমান্ড",
        "admin_list": "`/creategame` - একটি CHEST GAME তৈরি ও শুরু করুন\n`/hint [text]` - ইঙ্গিত পান\n`/status` - বট স্ট্যাটাস\n`/language [code]` - ভাষা পরিবর্তন করুন",
        "public_commands": "📊 পাবলিক কমান্ড",
        "public_list": "`/price` - পুরষ্কার দেখুন\n`/games` - গেম তালিকা\n`/winners` - বিজয়ী দেখুন\n`/help` - সাহায্য মেনু",
        "how_to_play": "🎮 কীভাবে খেলবেন",
        "how_to_play_desc": "যে চ্যানেলে CHEST GAME তৈরি করা হয়েছিল সেখানে গোপন শব্দটি পাঠান!",
        "prefix_commands": "📝 প্রিফিক্স কমান্ড",
        "prefix_list": "`!help` - /help এর সমান",
        "lang_only_admin": "❌ শুধুমাত্র প্রশাসকরা ভাষা পরিবর্তন করতে পারেন।",
        "lang_current": "🌐 বর্তমান ভাষা: **{lang}**",
        "lang_set": "✅ ভাষা সেট করা হয়েছে **{lang}**-এ!",
        "lang_invalid": "❌ অবৈধ ভাষা কোড।",
        "lang_available": "উপলব্ধ ভাষাসমূহ: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "ব্যবহার: `/language en` বা `/language fr`",
        "congratulations": "🎉 অভিনন্দন! 🎉",
        "found_word": "**{author}** গোপন শব্দটি খুঁজে পেয়েছেন!",
        "word": "📝 শব্দ",
        "total_wins": "🏅 মোট জয়",
        "game_id_label": "🏆 গেম আইডি",
        "status_completed": "✅ স্ট্যাটাস",
        "game_completed": "**খেলা সম্পন্ন!** 🎯",
        "victory_reply": "🎉 **{author}** **{reward}** জিতেছেন! খেলা এখন বন্ধ! 👏",
        "auto_closed": "CHEST GAME - খেলা স্বয়ংক্রিয়ভাবে বন্ধ হয়েছে",
        "game_not_found": "❌ গেম `{id}` পাওয়া যায়নি।",
        "no_active_channel": "❌ এই চ্যানেলে কোনো সক্রিয় খেলা নেই।",
        "invalid_image": "❌ ফাইলটি অবশ্যই একটি ছবি হতে হবে (jpg, png, gif, webp)।",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} অক্ষর",
        "bot_ping": "🏓 পং! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 বট সফলভাবে পুনরায় চালু হয়েছে!",
        "hint_length": "📏 {count} অক্ষর",
        "hint_starts": "🔤 শুরু হয় **{letter}** দিয়ে",
        "hint_ends": "🔚 শেষ হয় **{letter}** দিয়ে",
        "hint_vowels": "🔊 {count} স্বরবর্ণ",
        "hint_consonants": "🔇 {count} ব্যঞ্জনবর্ণ",
        "hint_unique": "📊 {count} অনন্য অক্ষর",
        "hint_double": "🔄 {text} দ্বৈত অক্ষর",
        "hint_vowel_pos": "📍 প্রথম স্বরবর্ণ অবস্থান **{pos}**-এ",
        "hint_middle": "🎯 মধ্যম অক্ষর: **{letter}**",
        "hint_rhymes": "📌 মিল রয়েছে **{text}**-এর সাথে",
        "hint_characters": "🔎 মোট {count} অক্ষর",
        "contains": "ধারণ করে",
        "no_double": "নেই",
        "not_activated": "❌ এই সার্ভারে CHEST GAME সক্রিয় করা হয়নি। একটি লাইসেন্স কী দিয়ে সক্রিয় করতে আমাদের ওয়েব প্যানেল দেখুন: {panelUrl}"
    },
    "pt": {
        "name": "Português",
        "admin_only": "❌ Você deve ser um administrador para usar este comando.",
        "game_created_private": "🔒 Jogo Criado e Iniciado!",
        "game_created_desc": "O jogo foi criado e está **ativo imediatamente**!",
        "game_id": "🆔 ID do Jogo",
        "secret_word": "🔐 Palavra Secreta",
        "main_hint": "💡 Dica Principal",
        "reward": "🎁 Recompensa",
        "duration": "⏰ Duração",
        "max_attempts": "❌ {author}, você excedeu o número máximo de tentativas para este jogo!",
        "unlimited": "Ilimitado",
        "channel": "📡 Canal",
        "one_win_only": "⚠️ Vitória Única",
        "one_win_desc": "O jogo será excluído automaticamente após a vitória!",
        "image": "🖼️ Imagem",
        "view_image": "[Ver imagem]",
        "only_you": "CHEST GAME - Apenas você pode ver isto",
        "game_started": "🎮 Novo CHEST GAME Iniciado!",
        "hint_label": "**💡 Dica:**",
        "word_length": "📏 Comprimento da Palavra",
        "letters": "letras",
        "ends": "⏰ Termina em",
        "winner_be_first": "Seja o primeiro a encontrar a palavra secreta!",
        "first_wins": "CHEST GAME - A primeira resposta correta vence!",
        "game_started_public": "🆕 **{user}** iniciou um novo CHEST GAME! Encontre a palavra secreta para vencer!",
        "no_hint": "Nenhuma dica fornecida",
        "no_reward": "Sem recompensa",
        "hint_only_admin": "❌ Apenas administradores podem dar dicas.",
        "no_active_games": "❌ Nenhum jogo ativo neste canal.",
        "new_hint": "🔍 Nova Dica!",
        "hint_type": "ℹ️ Tipo de Dica",
        "random_hardcoded": "Dica aleatória",
        "custom_hint": "Dica personalizada",
        "total_hints": "📊 Total de Dicas Disponíveis",
        "hint_count": "{count} dicas no total",
        "price_title": "💰 Preços para o bot!",
        "price_desc": "Aqui estão todas as recompensas que você pode ganhar no CHEST GAME!",
        "how_to_win": "🎮 Como obter recompensas?",
        "how_to_win_desc": "Abra um ticket para comprar!",
        "powered_by": "CHEST GAME - Desenvolvido por RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - Status do Bot",
        "active_total": "🎮 Jogos Ativos (Total)",
        "active_channel": "🎮 Jogos Ativos (Este Canal)",
        "completed_games": "🏆 Jogos Concluídos",
        "winners_count": "🏆 Vencedores",
        "attempts_count": "📝 Tentativas",
        "servers_count": "🌐 Servidores",
        "no_games": "❌ Nenhum CHEST GAME neste canal.",
        "games_title": "🎮 CHEST GAMES em <#{channel}>",
        "active_label": "🟢 Ativos ({count})",
        "completed_label": "✅ Concluídos ({count})",
        "inactive_label": "🔴 Inativos ({count})",
        "finished": "Finalizado",
        "none": "Nenhum",
        "and_more": "... e mais {count}",
        "no_winners_game": "❌ Nenhum vencedor para o jogo `{id}`",
        "no_winners": "❌ Nenhum vencedor ainda.",
        "winners_title": "🏆 CHEST GAME - Vencedores",
        "help_title": "🤖 CHEST GAME - Comandos",
        "help_desc": "Aqui estão todos os comandos disponíveis para CHEST GAME",
        "admin_commands": "🛠️ Comandos de Administrador",
        "admin_list": "`/creategame` - Cria e inicia um CHEST GAME\n`/hint [texto]` - Dica aleatória ou personalizada\n`/status` - Status do bot\n`/language [código]` - Altera o idioma do bot",
        "public_commands": "📊 Comandos Públicos",
        "public_list": "`/price` - Mostra preços e recompensas\n`/games` - Lista jogos neste canal\n`/winners` - Mostra vencedores\n`/help` - Este menu de ajuda",
        "how_to_play": "🎮 Como Jogar",
        "how_to_play_desc": "Envie a palavra secreta no canal onde o CHEST GAME foi criado!",
        "prefix_commands": "📝 Comandos de Prefixo",
        "prefix_list": "`!help` - O mesmo que /help",
        "lang_only_admin": "❌ Apenas administradores podem mudar o idioma.",
        "lang_current": "🌐 Idioma atual: **{lang}**",
        "lang_set": "✅ Idioma definido para **{lang}**!",
        "lang_invalid": "❌ Código de idioma inválido.",
        "lang_available": "Idiomas disponíveis: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "Uso: `/language en` ou `/language pt`",
        "congratulations": "🎉 Parabéns! 🎉",
        "found_word": "**{author}** encontrou a palavra secreta!",
        "word": "📝 Palavra",
        "total_wins": "🏅 Total de Vitórias",
        "game_id_label": "🏆 ID do Jogo",
        "status_completed": "✅ Status",
        "game_completed": "**Jogo Concluído!** 🎯",
        "victory_reply": "🎉 **{author}** ganhou **{reward}**! O jogo está encerrado! 👏",
        "auto_closed": "CHEST GAME - Jogo encerrado automaticamente",
        "game_not_found": "❌ Jogo `{id}` não encontrado.",
        "no_active_channel": "❌ Nenhum jogo ativo neste canal.",
        "invalid_image": "❌ O arquivo deve ser uma imagem (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} letras",
        "bot_ping": "🏓 Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 Bot reiniciado com sucesso!",
        "hint_length": "📏 {count} letras",
        "hint_starts": "🔤 Começa com **{letter}**",
        "hint_ends": "🔚 Termina com **{letter}**",
        "hint_vowels": "🔊 {count} vogal(is)",
        "hint_consonants": "🔇 {count} consoante(s)",
        "hint_unique": "📊 {count} letra(s) única(s)",
        "hint_double": "🔄 {text} letras duplas",
        "hint_vowel_pos": "📍 Primeira vogal na posição **{pos}**",
        "hint_middle": "🎯 Letra do meio: **{letter}**",
        "hint_rhymes": "📌 Rima com **{text}**",
        "hint_characters": "🔎 {count} caracteres no total",
        "contains": "Contém",
        "no_double": "Não contém",
        "not_activated": "❌ Este servidor não ativou o CHEST GAME. Acesse nosso painel web para ativá-lo com uma chave de licença: {panelUrl}"
    },
    "ru": {
        "name": "Русский",
        "admin_only": "❌ Вы должны быть администратором, чтобы использовать эту команду.",
        "game_created_private": "🔒 Игра создана и запущена!",
        "game_created_desc": "Игра создана и **активна прямо сейчас**!",
        "game_id": "🆔 ID игры",
        "secret_word": "🔐 Секретное слово",
        "main_hint": "💡 Главная подсказка",
        "reward": "🎁 Награда",
        "duration": "⏰ Длительность",
        "max_attempts": "❌ {author}, вы превысили максимальное количество попыток для этой игры!",
        "unlimited": "Без ограничений",
        "channel": "📡 Канал",
        "one_win_only": "⚠️ Только одна победа",
        "one_win_desc": "Игра будет автоматически удалена после победы!",
        "image": "🖼️ Изображение",
        "view_image": "[Посмотреть изображение]",
        "only_you": "CHEST GAME - Это видите только вы",
        "game_started": "🎮 Новая CHEST GAME началась!",
        "hint_label": "**💡 Подсказка:**",
        "word_length": "📏 Длина слова",
        "letters": "букв",
        "ends": "⏰ Заканчивается",
        "winner_be_first": "Будьте первым, кто угадает секретное слово!",
        "first_wins": "CHEST GAME - Первый правильный ответ побеждает!",
        "game_started_public": "🆕 **{user}** начал новую CHEST GAME! Угадайте секретное слово, чтобы победить!",
        "no_hint": "Подсказка не указана",
        "no_reward": "Без награды",
        "hint_only_admin": "❌ Только администраторы могут давать подсказки.",
        "no_active_games": "❌ В этом канале нет активных игр.",
        "new_hint": "🔍 Новая подсказка!",
        "hint_type": "ℹ️ Тип подсказки",
        "random_hardcoded": "Случайная подсказка",
        "custom_hint": "Пользовательская подсказка",
        "total_hints": "📊 Всего доступно подсказок",
        "hint_count": "{count} всего подсказок",
        "price_title": "💰 Цены на бота!",
        "price_desc": "Вот все награды, которые вы можете выиграть в CHEST GAME!",
        "how_to_win": "🎮 Как получить награды?",
        "how_to_win_desc": "Создайте тикет для покупки!",
        "powered_by": "CHEST GAME - Разработано RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - Статус бота",
        "active_total": "🎮 Активные игры (Всего)",
        "active_channel": "🎮 Активные игры (Этот канал)",
        "completed_games": "🏆 Завершенные игры",
        "winners_count": "🏆 Победители",
        "attempts_count": "📝 Попытки",
        "servers_count": "🌐 Серверы",
        "no_games": "❌ В этом канале нет игр CHEST GAME.",
        "games_title": "🎮 CHEST GAMES в <#{channel}>",
        "active_label": "🟢 Активные ({count})",
        "completed_label": "✅ Завершенные ({count})",
        "inactive_label": "🔴 Неактивные ({count})",
        "finished": "Завершена",
        "none": "Нет",
        "and_more": "... и еще {count}",
        "no_winners_game": "❌ Нет победителей для игры `{id}`",
        "no_winners": "❌ Победителей пока нет.",
        "winners_title": "🏆 CHEST GAME - Победители",
        "help_title": "🤖 CHEST GAME - Команды",
        "help_desc": "Вот все доступные команды для CHEST GAME",
        "admin_commands": "🛠️ Команды администратора",
        "admin_list": "`/creategame` - Создать и запустить CHEST GAME\n`/hint [текст]` - Получить подсказку\n`/status` - Статус бота\n`/language [код]` - Изменить язык бота",
        "public_commands": "📊 Публичные команды",
        "public_list": "`/price` - Награды и цены\n`/games` - Список игр в канале\n`/winners` - Победители\n`/help` - Справка",
        "how_to_play": "🎮 Как играть",
        "how_to_play_desc": "Отправьте секретное слово в канале, где была создана CHEST GAME!",
        "prefix_commands": "📝 Префиксные команды",
        "prefix_list": "`!help` - То же, что и /help",
        "lang_only_admin": "❌ Только администраторы могут менять язык.",
        "lang_current": "🌐 Текущий язык: **{lang}**",
        "lang_set": "✅ Язык установлен на **{lang}**!",
        "lang_invalid": "❌ Неверный код языка.",
        "lang_available": "Доступные языки: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "Использование: `/language en` или `/language ru`",
        "congratulations": "🎉 Поздравляем! 🎉",
        "found_word": "**{author}** угадал(а) секретное слово!",
        "word": "📝 Слово",
        "total_wins": "🏅 Всего побед",
        "game_id_label": "🏆 ID игры",
        "status_completed": "✅ Статус",
        "game_completed": "**Игра завершена!** 🎯",
        "victory_reply": "🎉 **{author}** выиграл(а) **{reward}**! Игра завершена! 👏",
        "auto_closed": "CHEST GAME - Игра автоматически завершена",
        "game_not_found": "❌ Игра `{id}` не найдена.",
        "no_active_channel": "❌ В этом канале нет активных игр.",
        "invalid_image": "❌ Файл должен быть изображением (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} букв",
        "bot_ping": "🏓 Понг! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 Бот успешно перезапущен!",
        "hint_length": "📏 {count} букв",
        "hint_starts": "🔤 Начинается на **{letter}**",
        "hint_ends": "🔚 Заканчивается на **{letter}**",
        "hint_vowels": "🔊 {count} гласных",
        "hint_consonants": "🔇 {count} согласных",
        "hint_unique": "📊 {count} уникальных букв",
        "hint_double": "🔄 {text} двойные буквы",
        "hint_vowel_pos": "📍 Первая гласная на позиции **{pos}**",
        "hint_middle": "🎯 Буква в середине: **{letter}**",
        "hint_rhymes": "📌 Рифмуется с **{text}**",
        "hint_characters": "🔎 Всего {count} символов",
        "contains": "Содержит",
        "no_double": "Не содержит",
        "not_activated": "❌ Этот сервер не активировал CHEST GAME. Перейдите в нашу веб-панель для активации с помощью ключа: {panelUrl}"
    },
    "ur": {
        "name": "اردو",
        "admin_only": "❌ اس کمانڈ کو استعمال کرنے کے لیے آپ کا ایڈمنسٹریٹر ہونا ضروری ہے۔",
        "game_created_private": "🔒 کھیل بن گیا اور شروع ہو گیا!",
        "game_created_desc": "کھیل بن گیا ہے اور **فوری طور پر فعال** ہے!",
        "game_id": "🆔 گیم آئی ڈی",
        "secret_word": "🔐 خفیہ لفظ",
        "main_hint": "💡 بنیادی اشارہ",
        "reward": "🎁 انعام",
        "duration": "⏰ مدت",
        "max_attempts": "❌ {author}، آپ نے اس کھیل کے لیے زیادہ سے زیادہ کوششیں ختم کر دی ہیں!",
        "unlimited": "لامحدود",
        "channel": "📡 چینل",
        "one_win_only": "⚠️ صرف ایک جیت",
        "one_win_desc": "جیتنے پر کھیل خود بخود ختم ہو جائے گا!",
        "image": "🖼️ تصویر",
        "view_image": "[تصویر دیکھیں]",
        "only_you": "CHEST GAME - صرف آپ یہ دیکھ سکتے ہیں",
        "game_started": "🎮 نیا CHEST GAME شروع ہوا!",
        "hint_label": "**💡 اشارہ:**",
        "word_length": "📏 لفظ کی لمبائی",
        "letters": "حروف",
        "ends": "⏰ اختتام",
        "winner_be_first": "سب سے پہلے خفیہ لفظ تلاش کریں!",
        "first_wins": "CHEST GAME - پہلا صحیح جواب جیتتا ہے!",
        "game_started_public": "🆕 **{user}** نے ایک نیا CHEST GAME شروع کیا! جیتنے کے لیے خفیہ لفظ تلاش کریں!",
        "no_hint": "کوئی اشارہ نہیں دیا گیا",
        "no_reward": "کوئی انعام نہیں",
        "hint_only_admin": "❌ صرف ایڈمنسٹریٹر اشارے دے سکتے ہیں۔",
        "no_active_games": "❌ اس چینل میں کوئی فعال کھیل نہیں ہے۔",
        "new_hint": "🔍 نیا اشارہ!",
        "hint_type": "ℹ️ اشارے کی قسم",
        "random_hardcoded": "بے ترتیب اشارہ",
        "custom_hint": "اپنی مرضی کا اشارہ",
        "total_hints": "📊 کل دستیاب اشارے",
        "hint_count": "{count} کل اشارے",
        "price_title": "💰 بوٹ کی قیمتیں!",
        "price_desc": "یہاں وہ تمام انعامات ہیں جو آپ CHEST GAME میں جیت سکتے ہیں!",
        "how_to_win": "🎮 انعامات کیسے حاصل کریں؟",
        "how_to_win_desc": "خریدنے کے لیے ٹکٹ بنائیں!",
        "powered_by": "CHEST GAME - تقویت یافتہ از RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - بوٹ کی حیثیت",
        "active_total": "🎮 فعال کھیل (کل)",
        "active_channel": "🎮 فعال کھیل (یہ چینل)",
        "completed_games": "🏆 مکمل شدہ کھیل",
        "winners_count": "🏆 فاتحین",
        "attempts_count": "📝 کوششیں",
        "servers_count": "🌐 سرورز",
        "no_games": "❌ اس چینل میں کوئی کھیل نہیں ہے۔",
        "games_title": "🎮 <#{channel}> میں CHEST GAMES",
        "active_label": "🟢 فعال ({count})",
        "completed_label": "✅ مکمل ({count})",
        "inactive_label": "🔴 غیر فعال ({count})",
        "finished": "ختم ہوا",
        "none": "کوئی نہیں",
        "and_more": "... اور مزید {count}",
        "no_winners_game": "❌ کھیل `{id}` کے لیے کوئی فاتح نہیں ہے",
        "no_winners": "❌ ابھی تک کوئی فاتح نہیں ہے۔",
        "winners_title": "🏆 CHEST GAME - فاتحین",
        "help_title": "🤖 CHEST GAME - کمانڈز",
        "help_desc": "CHEST GAME کی تمام دستیاب کمانڈز",
        "admin_commands": "🛠️ ایڈمن کمانڈز",
        "admin_list": "`/creategame` - کھیل بنائیں اور شروع کریں\n`/hint [text]` - اشارہ حاصل کریں\n`/status` - بوٹ کی حیثیت\n`/language [code]` - زبان تبدیل کریں",
        "public_commands": "📊 عوامی کمانڈز",
        "public_list": "`/price` - انعامات دیکھیں\n`/games` - کھیلوں کی فہرست\n`/winners` - فاتحین دیکھیں\n`/help` - مدد کا مینو",
        "how_to_play": "🎮 کھیلنے کا طریقہ",
        "how_to_play_desc": "اس چینل میں خفیہ لفظ بھیجیں جہاں کھیل بنایا گیا تھا!",
        "prefix_commands": "📝 پریفکس کمانڈز",
        "prefix_list": "`!help` - /help جیسا ہی ہے",
        "lang_only_admin": "❌ صرف ایڈمنسٹریٹر زبان تبدیل کر سکتے ہیں۔",
        "lang_current": "🌐 موجودہ زبان: **{lang}**",
        "lang_set": "✅ زبان تبدیل کر کے **{lang}** کر دی گئی ہے!",
        "lang_invalid": "❌ غلط زبان کا کوڈ۔",
        "lang_available": "دستیاب زبانیں: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "استعمال: `/language en` یا `/language ur`",
        "congratulations": "🎉 مبارک ہو! 🎉",
        "found_word": "**{author}** نے خفیہ لفظ تلاش کر لیا!",
        "word": "📝 لفظ",
        "total_wins": "🏅 کل فتوحات",
        "game_id_label": "🏆 گیم آئی ڈی",
        "status_completed": "✅ حیثیت",
        "game_completed": "**کھیل مکمل ہو گیا!** 🎯",
        "victory_reply": "🎉 **{author}** نے **{reward}** جیت لیا! کھیل اب بند ہے! 👏",
        "auto_closed": "CHEST GAME - کھیل خود بخود بند ہو گیا",
        "game_not_found": "❌ کھیل `{id}` نہیں ملا۔",
        "no_active_channel": "❌ اس چینل میں کوئی فعال کھیل نہیں ہے۔",
        "invalid_image": "❌ فائل ایک تصویر ہونی چاہیے (jpg, png, gif, webp)۔",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} حروف",
        "bot_ping": "🏓 پونگ! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 بوٹ کامیابی سے دوبارہ شروع ہوا!",
        "hint_length": "📏 {count} حروف",
        "hint_starts": "🔤 شروع ہوتا ہے **{letter}** سے",
        "hint_ends": "🔚 ختم ہوتا ہے **{letter}** پر",
        "hint_vowels": "🔊 {count} مصوتے (vowels)",
        "hint_consonants": "🔇 {count} مصمتے (consonants)",
        "hint_unique": "📊 {count} منفرد حروف",
        "hint_double": "🔄 {text} دوہرے حروف",
        "hint_vowel_pos": "📍 پہلا مصوتہ پوزیشن **{pos}** پر ہے",
        "hint_middle": "🎯 درمیانی حرف: **{letter}**",
        "hint_rhymes": "📌 ہم قافیہ ہے **{text}** سے",
        "hint_characters": "🔎 کل {count} حروف",
        "contains": "موجود ہیں",
        "no_double": "نہیں ہیں",
        "not_activated": "❌ اس سرور پر CHEST GAME فعال نہیں ہے۔ اسے کلید کے ساتھ فعال کرنے کے لیے ہمارے ویب پینل پر جائیں: {panelUrl}"
    },
    "id": {
        "name": "Bahasa Indonesia",
        "admin_only": "❌ Anda harus menjadi administrator untuk menggunakan perintah ini.",
        "game_created_private": "🔒 Game Dibuat & Dimulai!",
        "game_created_desc": "Game telah dibuat dan **langsung aktif**!",
        "game_id": "🆔 ID Game",
        "secret_word": "🔐 Kata Rahasia",
        "main_hint": "💡 Petunjuk Utama",
        "reward": "🎁 Hadiah",
        "duration": "⏰ Durasi",
        "max_attempts": "❌ {author}, Anda telah melebihi batas percobaan maksimum untuk game ini!",
        "unlimited": "Tanpa Batas",
        "channel": "📡 Saluran",
        "one_win_only": "⚠️ Hanya Satu Pemenang",
        "one_win_desc": "Game akan otomatis dihapus saat dimenangkan!",
        "image": "🖼️ Gambar",
        "view_image": "[Lihat gambar]",
        "only_you": "CHEST GAME - Hanya Anda yang dapat melihat ini",
        "game_started": "🎮 CHEST GAME Baru Dimulai!",
        "hint_label": "**💡 Petunjuk:**",
        "word_length": "📏 Panjang Kata",
        "letters": "huruf",
        "ends": "⏰ Berakhir",
        "winner_be_first": "Jadilah yang pertama menemukan kata rahasia!",
        "first_wins": "CHEST GAME - Jawaban benar pertama yang menang!",
        "game_started_public": "🆕 **{user}** memulai CHEST GAME baru! Temukan kata rahasia untuk menang!",
        "no_hint": "Tidak ada petunjuk yang diberikan",
        "no_reward": "Tanpa hadiah",
        "hint_only_admin": "❌ Hanya administrator yang dapat memberikan petunjuk.",
        "no_active_games": "❌ Tidak ada game aktif di saluran ini.",
        "new_hint": "🔍 Petunjuk Baru!",
        "hint_type": "ℹ️ Jenis Petunjuk",
        "random_hardcoded": "Petunjuk acak",
        "custom_hint": "Petunjuk kustom",
        "total_hints": "📊 Total Petunjuk Tersedia",
        "hint_count": "{count} total petunjuk",
        "price_title": "💰 Harga untuk bot!",
        "price_desc": "Berikut adalah semua hadiah yang bisa Anda menangkan di CHEST GAME!",
        "how_to_win": "🎮 Cara mendapatkan hadiah?",
        "how_to_win_desc": "Buka tiket untuk membeli!",
        "powered_by": "CHEST GAME - Didukung oleh RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - Status Bot",
        "active_total": "🎮 Game Aktif (Total)",
        "active_channel": "🎮 Game Aktif (Saluran Ini)",
        "completed_games": "🏆 Game Selesai",
        "winners_count": "🏆 Pemenang",
        "attempts_count": "📝 Percobaan",
        "servers_count": "🌐 Server",
        "no_games": "❌ Tidak ada game di saluran ini.",
        "games_title": "🎮 CHEST GAMES di <#{channel}>",
        "active_label": "🟢 Aktif ({count})",
        "completed_label": "✅ Selesai ({count})",
        "inactive_label": "🔴 Tidak Aktif ({count})",
        "finished": "Selesai",
        "none": "Tidak ada",
        "and_more": "... dan {count} lainnya",
        "no_winners_game": "❌ Tidak ada pemenang untuk game `{id}`",
        "no_winners": "❌ Belum ada pemenang.",
        "winners_title": "🏆 CHEST GAME - Pemenang",
        "help_title": "🤖 CHEST GAME - Perintah",
        "help_desc": "Berikut adalah semua perintah yang tersedia untuk CHEST GAME",
        "admin_commands": "🛠️ Perintah Admin",
        "admin_list": "`/creategame` - Buat dan mulai game\n`/hint [teks]` - Dapatkan petunjuk\n`/status` - Status bot\n`/language [kode]` - Ubah bahasa bot",
        "public_commands": "📊 Perintah Publik",
        "public_list": "`/price` - Lihat hadiah\n`/games` - Daftar game\n`/winners` - Lihat pemenang\n`/help` - Menu bantuan",
        "how_to_play": "🎮 Cara Bermain",
        "how_to_play_desc": "Kirim kata rahasia di saluran tempat CHEST GAME dibuat!",
        "prefix_commands": "📝 Perintah Prefix",
        "prefix_list": "`!help` - Sama dengan /help",
        "lang_only_admin": "❌ Hanya administrator yang dapat mengubah bahasa.",
        "lang_current": "🌐 Bahasa saat ini: **{lang}**",
        "lang_set": "✅ Bahasa diatur ke **{lang}**!",
        "lang_invalid": "❌ Kode bahasa tidak valid.",
        "lang_available": "Bahasa yang tersedia: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "Penggunaan: `/language en` atau `/language id`",
        "congratulations": "🎉 Selamat! 🎉",
        "found_word": "**{author}** menemukan kata rahasia!",
        "word": "📝 Kata",
        "total_wins": "🏅 Total Kemenangan",
        "game_id_label": "🏆 ID Game",
        "status_completed": "✅ Status",
        "game_completed": "**Game Selesai!** 🎯",
        "victory_reply": "🎉 **{author}** memenangkan **{reward}**! Game sekarang ditutup! 👏",
        "auto_closed": "CHEST GAME - Game ditutup secara otomatis",
        "game_not_found": "❌ Game `{id}` tidak ditemukan.",
        "no_active_channel": "❌ Tidak ada game aktif di saluran ini.",
        "invalid_image": "❌ File harus berupa gambar (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} huruf",
        "bot_ping": "🏓 Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 Bot berhasil dimulai ulang!",
        "hint_length": "📏 {count} huruf",
        "hint_starts": "🔤 Dimulai dengan **{letter}**",
        "hint_ends": "🔚 Berakhir dengan **{letter}**",
        "hint_vowels": "🔊 {count} huruf vokal",
        "hint_consonants": "🔇 {count} huruf konsonan",
        "hint_unique": "📊 {count} huruf unik",
        "hint_double": "🔄 {text} huruf ganda",
        "hint_vowel_pos": "📍 Vokal pertama pada posisi **{pos}**",
        "hint_middle": "🎯 Huruf tengah: **{letter}**",
        "hint_rhymes": "📌 Berima dengan **{text}**",
        "hint_characters": "🔎 Total {count} karakter",
        "contains": "Mengandung",
        "no_double": "Tidak ada",
        "not_activated": "❌ Server ini belum mengaktifkan CHEST GAME. Kunjungi panel web kami untuk mengaktifkannya dengan kunci lisensi: {panelUrl}"
    },
    "de": {
        "name": "Deutsch",
        "admin_only": "❌ Sie müssen Administrator sein, um diesen Befehl auszuführen.",
        "game_created_private": "🔒 Spiel erstellt & gestartet!",
        "game_created_desc": "Das Spiel wurde erstellt und ist **sofort aktiv**!",
        "game_id": "🆔 Spiel-ID",
        "secret_word": "🔐 Geheimwort",
        "main_hint": "💡 Haupthinweis",
        "reward": "🎁 Belohnung",
        "duration": "⏰ Dauer",
        "max_attempts": "❌ {author}, Sie haben die maximale Anzahl an Versuchen überschritten!",
        "unlimited": "Unbegrenzt",
        "channel": "📡 Kanal",
        "one_win_only": "⚠️ Nur ein Gewinner",
        "one_win_desc": "Das Spiel wird nach dem Gewinn automatisch gelöscht!",
        "image": "🖼️ Bild",
        "view_image": "[Bild ansehen]",
        "only_you": "CHEST GAME - Nur Sie können dies sehen",
        "game_started": "🎮 Neues CHEST GAME gestartet!",
        "hint_label": "**💡 Hinweis:**",
        "word_length": "📏 Wortlänge",
        "letters": "Buchstaben",
        "ends": "⏰ Endet um",
        "winner_be_first": "Sei der Erste, der das geheime Wort findet!",
        "first_wins": "CHEST GAME - Die erste richtige Antwort gewinnt!",
        "game_started_public": "🆕 **{user}** hat ein neues CHEST GAME gestartet! Finde das Geheimwort, um zu gewinnen!",
        "no_hint": "Kein Hinweis angegeben",
        "no_reward": "Keine Belohnung",
        "hint_only_admin": "❌ Nur Administratoren können Hinweise geben.",
        "no_active_games": "❌ Keine aktiven Spiele in diesem Kanal.",
        "new_hint": "🔍 Neuer Hinweis!",
        "hint_type": "ℹ️ Hinweistyp",
        "random_hardcoded": "Zufälliger Hinweis",
        "custom_hint": "Benutzerdefinierter Hinweis",
        "total_hints": "📊 Verfügbare Hinweise insgesamt",
        "hint_count": "{count} Hinweise insgesamt",
        "price_title": "💰 Preise für den Bot!",
        "price_desc": "Hier sind alle Belohnungen, die Sie in CHEST GAME gewinnen können!",
        "how_to_win": "🎮 Wie erhalte ich Belohnungen?",
        "how_to_win_desc": "Erstellen Sie ein Ticket zum Kaufen!",
        "powered_by": "CHEST GAME - Bereitgestellt von RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - Bot-Status",
        "active_total": "🎮 Aktive Spiele (Gesamt)",
        "active_channel": "🎮 Aktive Spiele (Dieser Kanal)",
        "completed_games": "🏆 Abgeschlossene Spiele",
        "winners_count": "🏆 Gewinner",
        "attempts_count": "📝 Versuche",
        "servers_count": "🌐 Server",
        "no_games": "❌ Keine Spiele in diesem Kanal.",
        "games_title": "🎮 CHEST GAMES in <#{channel}>",
        "active_label": "🟢 Aktiv ({count})",
        "completed_label": "✅ Abgeschlossen ({count})",
        "inactive_label": "🔴 Inaktiv ({count})",
        "finished": "Beendet",
        "none": "Keine",
        "and_more": "... und {count} weitere",
        "no_winners_game": "❌ Keine Gewinner für Spiel `{id}`",
        "no_winners": "❌ Noch keine Gewinner.",
        "winners_title": "🏆 CHEST GAME - Gewinner",
        "help_title": "🤖 CHEST GAME - Befehle",
        "help_desc": "Hier sind alle verfügbaren Befehle für CHEST GAME",
        "admin_commands": "🛠️ Admin-Befehle",
        "admin_list": "`/creategame` - Spiel erstellen & starten\n`/hint [text]` - Hinweis erhalten\n`/status` - Bot-Status\n`/language [code]` - Sprache ändern",
        "public_commands": "📊 Öffentliche Befehle",
        "public_list": "`/price` - Belohnungen anzeigen\n`/games` - Spiele auflisten\n`/winners` - Gewinner anzeigen\n`/help` - Dieses Hilfemenü",
        "how_to_play": "🎮 Spielanleitung",
        "how_to_play_desc": "Senden Sie das Geheimwort in den Kanal, in dem das CHEST GAME erstellt wurde!",
        "prefix_commands": "📝 Präfix-Befehle",
        "prefix_list": "`!help` - Wie /help",
        "lang_only_admin": "❌ Nur Administratoren können die Sprache ändern.",
        "lang_current": "🌐 Aktuelle Sprache: **{lang}**",
        "lang_set": "✅ Sprache auf **{lang}** geändert!",
        "lang_invalid": "❌ Ungültiger Sprachcode.",
        "lang_available": "Verfügbare Sprachen: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "Verwendung: `/language en` oder `/language de`",
        "congratulations": "🎉 Herzlichen Glückwunsch! 🎉",
        "found_word": "**{author}** hat das Geheimwort gefunden!",
        "word": "📝 Wort",
        "total_wins": "🏅 Gesamtsiege",
        "game_id_label": "🏆 Spiel-ID",
        "status_completed": "✅ Status",
        "game_completed": "**Spiel abgeschlossen!** 🎯",
        "victory_reply": "🎉 **{author}** hat **{reward}** gewonnen! Das Spiel ist geschlossen! 👏",
        "auto_closed": "CHEST GAME - Spiel automatisch beendet",
        "game_not_found": "❌ Spiel `{id}` nicht gefunden.",
        "no_active_channel": "❌ Keine aktiven Spiele in diesem Kanal.",
        "invalid_image": "❌ Die Datei muss ein Bild sein (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} Buchstaben",
        "bot_ping": "🏓 Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 Bot erfolgreich neugestartet!",
        "hint_length": "📏 {count} Buchstaben",
        "hint_starts": "🔤 Beginnt mit **{letter}**",
        "hint_ends": "🔚 Endet mit **{letter}**",
        "hint_vowels": "🔊 {count} Vokal(e)",
        "hint_consonants": "🔇 {count} Konsonant(en)",
        "hint_unique": "📊 {count} eindeutige(r) Buchstabe(n)",
        "hint_double": "🔄 {text} Doppelbuchstaben",
        "hint_vowel_pos": "📍 Erster Vokal an Position **{pos}**",
        "hint_middle": "🎯 Mittlerer Buchstabe: **{letter}**",
        "hint_rhymes": "📌 Reimt sich auf **{text}**",
        "hint_characters": "🔎 Insgesamt {count} Zeichen",
        "contains": "Enthält",
        "no_double": "Keine",
        "not_activated": "❌ Dieser Server hat CHEST GAME nicht aktiviert. Besuchen Sie unser Web-Panel, um es mit einem Lizenzschlüssel zu aktivieren: {panelUrl}"
    },
    "ja": {
        "name": "日本語",
        "admin_only": "❌ このコマンドを使用するには管理者である必要があります。",
        "game_created_private": "🔒 ゲームが作成され、開始されました！",
        "game_created_desc": "ゲームが作成され、**すぐに有効**になりました！",
        "game_id": "🆔 ゲームID",
        "secret_word": "🔐 秘密の言葉",
        "main_hint": "💡 メインヒント",
        "reward": "🎁 報酬",
        "duration": "⏰ 制限時間",
        "max_attempts": "❌ {author}、このゲームの最大試行回数を超えました！",
        "unlimited": "無制限",
        "channel": "📡 チャンネル",
        "one_win_only": "⚠️ 1回のみの勝利",
        "one_win_desc": "勝利するとゲームは自動的に削除されます！",
        "image": "🖼️ 画像",
        "view_image": "[画像を表示]",
        "only_you": "CHEST GAME - あなただけに表示されています",
        "game_started": "🎮 新しい CHEST GAME が開始されました！",
        "hint_label": "**💡 ヒント:**",
        "word_length": "📏 文字数",
        "letters": "文字",
        "ends": "⏰ 終了時刻",
        "winner_be_first": "最初に秘密の言葉を見つけましょう！",
        "first_wins": "CHEST GAME - 最初の正解者が勝ちます！",
        "game_started_public": "🆕 **{user}** が新しい CHEST GAME を開始しました！秘密の言葉を見つけて勝利しましょう！",
        "no_hint": "ヒントは提供されていません",
        "no_reward": "報酬なし",
        "hint_only_admin": "❌ ヒントを出せるのは管理者のみです。",
        "no_active_games": "❌ このチャンネルにはアクティブなゲームがありません。",
        "new_hint": "🔍 新しいヒント！",
        "hint_type": "ℹ️ ヒントの種類",
        "random_hardcoded": "ランダムヒント",
        "custom_hint": "カスタムヒント",
        "total_hints": "📊 利用可能な総ヒント数",
        "hint_count": "合計 {count} 個のヒント",
        "price_title": "💰 ボットの価格！",
        "price_desc": "CHEST GAME で獲得できるすべての報酬はこちらです！",
        "how_to_win": "🎮 報酬の受け取り方",
        "how_to_win_desc": "購入するにはチケットを作成してください！",
        "powered_by": "CHEST GAME - 提供: RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - ボットのステータス",
        "active_total": "🎮 アクティブなゲーム (全体)",
        "active_channel": "🎮 アクティブなゲーム (このチャンネル)",
        "completed_games": "🏆 完了したゲーム",
        "winners_count": "🏆 勝者数",
        "attempts_count": "📝 試行回数",
        "servers_count": "🌐 サーバー数",
        "no_games": "❌ このチャンネルにはゲームがありません。",
        "games_title": "🎮 <#{channel}> の CHEST GAMES",
        "active_label": "🟢 アクティブ ({count})",
        "completed_label": "✅ 完了 ({count})",
        "inactive_label": "🔴 非アクティブ ({count})",
        "finished": "終了",
        "none": "なし",
        "and_more": "... 他 {count} 件",
        "no_winners_game": "❌ ゲーム `{id}` の勝者はいません",
        "no_winners": "❌ まだ勝者はいません。",
        "winners_title": "🏆 CHEST GAME - 勝者一覧",
        "help_title": "🤖 CHEST GAME - コマンド",
        "help_desc": "CHEST GAME で利用可能なすべてのコマンド",
        "admin_commands": "🛠️ 管理者コマンド",
        "admin_list": "`/creategame` - ゲームを作成して開始\n`/hint [text]` - ヒントを表示\n`/status` - ボットのステータス\n`/language [code]` - 言語を変更",
        "public_commands": "📊 一般コマンド",
        "public_list": "`/price` - 報酬一覧\n`/games` - ゲーム一覧\n`/winners` - 勝者一覧\n`/help` - ヘルプメニュー",
        "how_to_play": "🎮 遊び方",
        "how_to_play_desc": "ゲームが作成されたチャンネルに秘密の言葉を送信してください！",
        "prefix_commands": "📝 プレフィックスコマンド",
        "prefix_list": "`!help` - /help と同じ",
        "lang_only_admin": "❌ 言語を変更できるのは管理者のみです。",
        "lang_current": "🌐 現在の言語: **{lang}**",
        "lang_set": "✅ 言語が **{lang}** に設定されました！",
        "lang_invalid": "❌ 無効な言語コードです。",
        "lang_available": "利用可能な言語: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "使い方: `/language en` または `/language ja`",
        "congratulations": "🎉 おめでとうございます！ 🎉",
        "found_word": "**{author}** が秘密の言葉を見つけました！",
        "word": "📝 単語",
        "total_wins": "🏅 通算勝利数",
        "game_id_label": "🏆 ゲームID",
        "status_completed": "✅ ステータス",
        "game_completed": "**ゲーム完了！** 🎯",
        "victory_reply": "🎉 **{author}** が **{reward}** を獲得しました！ゲームは終了しました！ 👏",
        "auto_closed": "CHEST GAME - 自動的に終了しました",
        "game_not_found": "❌ ゲーム `{id}` が見つかりません。",
        "no_active_channel": "❌ このチャンネルにはアクティブなゲームがありません。",
        "invalid_image": "❌ ファイルは画像形式 (jpg, png, gif, webp) である必要があります。",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} 文字",
        "bot_ping": "🏓 Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 ボットが正常に再起動しました！",
        "hint_length": "📏 {count} 文字",
        "hint_starts": "🔤 最初は **{letter}**",
        "hint_ends": "🔚 最後は **{letter}**",
        "hint_vowels": "🔊 母音 {count} 個",
        "hint_consonants": "🔇 子音 {count} 個",
        "hint_unique": "📊 異なる文字 {count} 個",
        "hint_double": "🔄 {text} 連続する文字",
        "hint_vowel_pos": "📍 最初の母音は **{pos}** 番目",
        "hint_middle": "🎯 真ん中の文字: **{letter}**",
        "hint_rhymes": "📌 **{text}** で韻を踏む",
        "hint_characters": "🔎 合計 {count} 文字",
        "contains": "あり",
        "no_double": "なし",
        "not_activated": "❌ このサーバーでは CHEST GAME が有効化されていません。ライセンスキーで有効化するにはウェブパネルにアクセスしてください: {panelUrl}"
    },
    "pcm": {
        "name": "Nigerian Pidgin",
        "admin_only": "❌ You must be admin to use dis command.",
        "game_created_private": "🔒 Game don create and start!",
        "game_created_desc": "Di game don ready and dey **active now now**!",
        "game_id": "🆔 Game ID",
        "secret_word": "🔐 Secret Word",
        "main_hint": "💡 Main Hint",
        "reward": "🎁 Reward",
        "duration": "⏰ Duration",
        "max_attempts": "❌ {author}, you don pass your maximum tries for dis game!",
        "unlimited": "Unlimited",
        "channel": "📡 Channel",
        "one_win_only": "⚠️ Na Only One Person Fit Win",
        "one_win_desc": "Di game go disappear once person win am!",
        "image": "🖼️ Picture",
        "view_image": "[Look picture]",
        "only_you": "CHEST GAME - Na only you fit see dis",
        "game_started": "🎮 New CHEST GAME don start!",
        "hint_label": "**💡 Hint:**",
        "word_length": "📏 Word Length",
        "letters": "letters",
        "ends": "⏰ E dey end",
        "winner_be_first": "Be di first person to find di secret word!",
        "first_wins": "CHEST GAME - First correct answer na him win!",
        "game_started_public": "🆕 **{user}** don start new CHEST GAME! Find di secret word make you win!",
        "no_hint": "No hint dey",
        "no_reward": "No reward",
        "hint_only_admin": "❌ Na only admins fit give hint.",
        "no_active_games": "❌ No active game dey dis channel.",
        "new_hint": "🔍 New Hint!",
        "hint_type": "ℹ️ Hint Type",
        "random_hardcoded": "Random hint",
        "custom_hint": "Custom hint",
        "total_hints": "📊 All Hints Wey Dey",
        "hint_count": "{count} total hints",
        "price_title": "💰 Price for di bot!",
        "price_desc": "See all di beta rewards wey you fit win for CHEST GAME!",
        "how_to_win": "🎮 How to collect reward?",
        "how_to_win_desc": "Open ticket to buy!",
        "powered_by": "CHEST GAME - Powered by RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - Bot Status",
        "active_total": "🎮 Active Games (Total)",
        "active_channel": "🎮 Active Games (Dis Channel)",
        "completed_games": "🏆 Games Wey Don Finish",
        "winners_count": "🏆 Winners",
        "attempts_count": "📝 Tries",
        "servers_count": "🌐 Servers",
        "no_games": "❌ No games dey inside dis channel.",
        "games_title": "🎮 CHEST GAMES for <#{channel}>",
        "active_label": "🟢 Active ({count})",
        "completed_label": "✅ Don Finish ({count})",
        "inactive_label": "🔴 Not Active ({count})",
        "finished": "Don Finish",
        "none": "Nothing",
        "and_more": "... and {count} more",
        "no_winners_game": "❌ Nobody win game `{id}`",
        "no_winners": "❌ Nobody don win yet.",
        "winners_title": "🏆 CHEST GAME - Winners",
        "help_title": "🤖 CHEST GAME - Commands",
        "help_desc": "All di commands wey dey for CHEST GAME",
        "admin_commands": "🛠️ Admin Commands",
        "admin_list": "`/creategame` - Start new CHEST GAME\n`/hint [text]` - Get hint\n`/status` - Check bot status\n`/language [code]` - Change language",
        "public_commands": "📊 Public Commands",
        "public_list": "`/price` - See all prices\n`/games` - See games\n`/winners` - See winners\n`/help` - Help menu",
        "how_to_play": "🎮 How to Play",
        "how_to_play_desc": "Drop di secret word for di channel wey dem create di CHEST GAME!",
        "prefix_commands": "📝 Prefix Commands",
        "prefix_list": "`!help` - Same tin as /help",
        "lang_only_admin": "❌ Na only admin fit change language.",
        "lang_current": "🌐 Language wey dey now: **{lang}**",
        "lang_set": "✅ Language don set to **{lang}**!",
        "lang_invalid": "❌ Language code no correct.",
        "lang_available": "Languages wey dey: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "How to use: `/language en` or `/language pcm`",
        "congratulations": "🎉 Congratulations! 🎉",
        "found_word": "**{author}** don catch di secret word!",
        "word": "📝 Word",
        "total_wins": "🏅 Total Wins",
        "game_id_label": "🏆 Game ID",
        "status_completed": "✅ Status",
        "game_completed": "**Game Don Finish!** 🎯",
        "victory_reply": "🎉 **{author}** win **{reward}**! Di game don close! 👏",
        "auto_closed": "CHEST GAME - Game don close automatically",
        "game_not_found": "❌ We no see game `{id}`.",
        "no_active_channel": "❌ No active game dey dis channel.",
        "invalid_image": "❌ Di file must be picture (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} letters",
        "bot_ping": "🏓 Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 Bot don restart well!",
        "hint_length": "📏 {count} letters",
        "hint_starts": "🔤 E start with **{letter}**",
        "hint_ends": "🔚 E finish with **{letter}**",
        "hint_vowels": "🔊 {count} vowel(s)",
        "hint_consonants": "🔇 {count} consonant(s)",
        "hint_unique": "📊 {count} special letter(s)",
        "hint_double": "🔄 {text} double letters",
        "hint_vowel_pos": "📍 First vowel dey position **{pos}**",
        "hint_middle": "🎯 Middle letter: **{letter}**",
        "hint_rhymes": "📌 E rhyme with **{text}**",
        "hint_characters": "🔎 Total {count} letters",
        "contains": "E get",
        "no_double": "No",
        "not_activated": "❌ Dis server never activate CHEST GAME. Go to our web panel to activate am with key: {panelUrl}"
    },
    "mr": {
        "name": "मराठी",
        "admin_only": "❌ हा कमांड वापरण्यासाठी तुम्ही प्रशासक असणे आवश्यक आहे.",
        "game_created_private": "🔒 खेळ तयार झाला आणि सुरू झाला!",
        "game_created_desc": "खेळ तयार करण्यात आला आहे आणि **लगेच सक्रिय** आहे!",
        "game_id": "🆔 गेम आयडी",
        "secret_word": "🔐 गुप्त शब्द",
        "main_hint": "💡 मुख्य संकेत",
        "reward": "🎁 बक्षीस",
        "duration": "⏰ कालावधी",
        "max_attempts": "❌ {author}, तुम्ही या खेळासाठी कमाल प्रयत्न मर्यादा ओलांडली आहे!",
        "unlimited": "अमर्यादित",
        "channel": "📡 चॅनल",
        "one_win_only": "⚠️ फक्त एकच विजेता",
        "one_win_desc": "जिंकल्यानंतर खेळ आपोआप हटवला जाईल!",
        "image": "🖼️ प्रतिमा",
        "view_image": "[प्रतिमा पहा]",
        "only_you": "CHEST GAME - हे फक्त तुम्ही पाहू शकता",
        "game_started": "🎮 नवीन CHEST GAME सुरू झाला!",
        "hint_label": "**💡 संकेत:**",
        "word_length": "📏 शब्दाची लांबी",
        "letters": "अक्षरे",
        "ends": "⏰ समाप्त होईल",
        "winner_be_first": "गुप्त शब्द शोधणारे पहिले व्हा!",
        "first_wins": "CHEST GAME - पहिले बरोबर उत्तर जिंकते!",
        "game_started_public": "🆕 **{user}** ने नवीन CHEST GAME सुरू केला! जिंकण्यासाठी गुप्त शब्द शोधा!",
        "no_hint": "कोणताही संकेत दिला नाही",
        "no_reward": "कोणतेही बक्षीस नाही",
        "hint_only_admin": "❌ फक्त प्रशासक संकेत देऊ शकतात.",
        "no_active_games": "❌ या चॅनेलमध्ये कोणतेही सक्रिय खेळ नाहीत.",
        "new_hint": "🔍 नवीन संकेत!",
        "hint_type": "ℹ️ संकेताचा प्रकार",
        "random_hardcoded": "यादृच्छिक संकेत",
        "custom_hint": "सानुकूल संकेत",
        "total_hints": "📊 एकूण उपलब्ध संकेत",
        "hint_count": "एकूण {count} संकेत",
        "price_title": "💰 बॉटसाठी किमती!",
        "price_desc": "येथे CHEST GAME मध्ये तुम्ही जिंकू शकता अशी सर्व बक्षिसे आहेत!",
        "how_to_win": "🎮 बक्षिसे कशी मिळवायची?",
        "how_to_win_desc": "खरेदी करण्यासाठी तिकीट तयार करा!",
        "powered_by": "CHEST GAME - RAFILEVRAI आणि ZM द्वारे समर्थित",
        "status_title": "📊 CHEST GAME - बॉट स्थिती",
        "active_total": "🎮 सक्रिय खेळ (एकूण)",
        "active_channel": "🎮 सक्रिय खेळ (हे चॅनेल)",
        "completed_games": "🏆 पूर्ण झालेले खेळ",
        "winners_count": "🏆 विजेते",
        "attempts_count": "📝 प्रयत्न",
        "servers_count": "🌐 सर्व्हर्स",
        "no_games": "❌ या चॅनेलमध्ये कोणतेही खेळ नाहीत.",
        "games_title": "🎮 <#{channel}> मधील CHEST GAMES",
        "active_label": "🟢 सक्रिय ({count})",
        "completed_label": "✅ पूर्ण ({count})",
        "inactive_label": "🔴 निष्क्रिय ({count})",
        "finished": "समाप्त",
        "none": "काहीही नाही",
        "and_more": "... आणि आणखी {count}",
        "no_winners_game": "❌ गेम `{id}` साठी कोणीही विजेता नाही",
        "no_winners": "❌ अद्याप कोणीही विजेता नाही.",
        "winners_title": "🏆 CHEST GAME - विजेते",
        "help_title": "🤖 CHEST GAME - कमांड्स",
        "help_desc": "CHEST GAME च्या सर्व उपलब्ध कमांड्स",
        "admin_commands": "🛠️ अ‍ॅडमिन कमांड्स",
        "admin_list": "`/creategame` - खेळ तयार करा आणि सुरू करा\n`/hint [text]` - संकेत मिळवा\n`/status` - बॉट स्थिती\n`/language [code]` - भाषा बदला",
        "public_commands": "📊 सार्वजनिक कमांड्स",
        "public_list": "`/price` - बक्षिसे पहा\n`/games` - खेळांची यादी\n`/winners` - विजेते पहा\n`/help` - मदत मेनू",
        "how_to_play": "🎮 कसे खेळायचे",
        "how_to_play_desc": "ज्या चॅनलमध्ये खेळ तयार केला गेला होता त्यामध्ये गुप्त शब्द पाठवा!",
        "prefix_commands": "📝 उपसर्ग कमांड्स",
        "prefix_list": "`!help` - /help प्रमाणेच",
        "lang_only_admin": "❌ फक्त प्रशासक भाषा बदलू शकतात.",
        "lang_current": "🌐 सद्य भाषा: **{lang}**",
        "lang_set": "✅ भाषा **{lang}** वर सेट केली आहे!",
        "lang_invalid": "❌ अवैध भाषा कोड.",
        "lang_available": "उपलब्ध भाषा: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "वापर: `/language en` किंवा `/language mr`",
        "congratulations": "🎉 अभिनंदन! 🎉",
        "found_word": "**{author}** ने गुप्त शब्द शोधला!",
        "word": "📝 शब्द",
        "total_wins": "🏅 एकूण विजय",
        "game_id_label": "🏆 गेम आयडी",
        "status_completed": "✅ स्थिती",
        "game_completed": "**खेळ पूर्ण झाला!** 🎯",
        "victory_reply": "🎉 **{author}** ने **{reward}** जिंकले! खेळ आता बंद झाला आहे! 👏",
        "auto_closed": "CHEST GAME - खेळ आपोआप बंद झाला",
        "game_not_found": "❌ गेम `{id}` सापडला नाही.",
        "no_active_channel": "❌ या चॅनेलमध्ये कोणतेही सक्रिय खेळ नाहीत.",
        "invalid_image": "❌ फाईल ही प्रतिमा (jpg, png, gif, webp) असणे आवश्यक आहे.",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} अक्षरे",
        "bot_ping": "🏓 पाँग! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 बॉट यशस्वीरित्या रीस्टार्ट झाला!",
        "hint_length": "📏 {count} अक्षरे",
        "hint_starts": "🔤 **{letter}** ने सुरू होते",
        "hint_ends": "🔚 **{letter}** ने संपते",
        "hint_vowels": "🔊 {count} स्वर",
        "hint_consonants": "🔇 {count} व्यंजने",
        "hint_unique": "📊 {count} अद्वितीय अक्षरे",
        "hint_double": "🔄 {text} दुहेरी अक्षरे",
        "hint_vowel_pos": "📍 पहिला स्वर स्थान **{pos}** वर आहे",
        "hint_middle": "🎯 मधले अक्षर: **{letter}**",
        "hint_rhymes": "📌 **{text}** सह यमक जुळते",
        "hint_characters": "🔎 एकूण {count} वर्ण",
        "contains": "समाविष्ट आहे",
        "no_double": "नाही",
        "not_activated": "❌ या सर्व्हरवर CHEST GAME सक्रिय केले नाही. परवाना कीसह सक्रिय करण्यासाठी आमच्या वेब पॅनेलला भेट द्या: {panelUrl}"
    },
    "te": {
        "name": "తెలుగు",
        "admin_only": "❌ ఈ ఆదేశాన్ని ఉపయోగించడానికి మీరు నిర్వాహకులు అయి ఉండాలి.",
        "game_created_private": "🔒 ఆట సృష్టించబడింది మరియు ప్రారంభించబడింది!",
        "game_created_desc": "ఆట సృష్టించబడింది మరియు **వెంటనే సక్రియం చేయబడింది**!",
        "game_id": "🆔 గేమ్ ID",
        "secret_word": "🔐 రహస్య పదం",
        "main_hint": "💡 ప్రధాన సూచన",
        "reward": "🎁 బహుమతి",
        "duration": "⏰ సమయం",
        "max_attempts": "❌ {author}, మీరు ఈ ఆట కోసం గరిష్ట ప్రయత్నాలను దాటిపోయారు!",
        "unlimited": "అపరిమితం",
        "channel": "📡 ఛానెల్",
        "one_win_only": "⚠️ ఒకే విజేత",
        "one_win_desc": "గెలిచిన తర్వాత ఆట స్వయంచాలకంగా తొలగించబడుతుంది!",
        "image": "🖼️ చిత్రం",
        "view_image": "[చిత్రాన్ని చూడండి]",
        "only_you": "CHEST GAME - మీరు మాత్రమే దీన్ని చూడగలరు",
        "game_started": "🎮 కొత్త CHEST GAME ప్రారంభమైంది!",
        "hint_label": "**💡 సూచన:**",
        "word_length": "📏 పద పొడవు",
        "letters": "అక్షరాలు",
        "ends": "⏰ ముగింపు",
        "winner_be_first": "రహస్య పదాన్ని కనుగొన్న మొదటి వ్యక్తి అవ్వండి!",
        "first_wins": "CHEST GAME - మొదటి సరైన సమాధానం గెలుస్తుంది!",
        "game_started_public": "🆕 **{user}** కొత్త CHEST GAMEని ప్రారంభించారు! గెలవడానికి రహస్య పదాన్ని కనుగొనండి!",
        "no_hint": "ఎలాంటి సూచన ఇవ్వలేదు",
        "no_reward": "బహుమతి లేదు",
        "hint_only_admin": "❌ నిర్వాహకులు మాత్రమే సూచనలు ఇవ్వగలరు.",
        "no_active_games": "❌ ఈ ఛానెల్‌లో యాక్టివ్ గేమ్‌లు లేవు.",
        "new_hint": "🔍 కొత్త సూచన!",
        "hint_type": "ℹ️ సూచన రకం",
        "random_hardcoded": "యాదృచ్ఛిక సూచన",
        "custom_hint": "అనుకూల సూచన",
        "total_hints": "📊 అందుబాటులో ఉన్న మొత్తం సూచనలు",
        "hint_count": "మొత్తం {count} సూచనలు",
        "price_title": "💰 బాట్ కోసం ధరలు!",
        "price_desc": "CHEST GAMEలో మీరు గెలుచుకోగల అన్ని బహుమతులు ఇక్కడ ఉన్నాయి!",
        "how_to_win": "🎮 బహుమతులు ఎలా పొందాలి?",
        "how_to_win_desc": "కొనుగోలు చేయడానికి టిక్కెట్‌ను సృష్టించండి!",
        "powered_by": "CHEST GAME - RAFILEVRAI & ZM ద్వారా అందించబడింది",
        "status_title": "📊 CHEST GAME - బాట్ స్థితి",
        "active_total": "🎮 యాక్టివ్ గేమ్‌లు (మొత్తం)",
        "active_channel": "🎮 యాక్టివ్ గేమ్‌లు (ఈ ఛానెల్)",
        "completed_games": "🏆 పూర్తయిన గేమ్‌లు",
        "winners_count": "🏆 విజేతలు",
        "attempts_count": "📝 ప్రయత్నాలు",
        "servers_count": "🌐 సర్వర్లు",
        "no_games": "❌ ఈ ఛానెల్‌లో గేమ్‌లు లేవు.",
        "games_title": "🎮 <#{channel}> లో CHEST GAMES",
        "active_label": "🟢 యాక్టివ్ ({count})",
        "completed_label": "✅ పూర్తయినవి ({count})",
        "inactive_label": "🔴 నిష్క్రియ ({count})",
        "finished": "ముగిసింది",
        "none": "ఏదీ లేదు",
        "and_more": "... మరియు మరో {count}",
        "no_winners_game": "❌ గేమ్ `{id}` కోసం విజేతలు లేరు",
        "no_winners": "❌ ఇంకా విజేతలు లేరు.",
        "winners_title": "🏆 CHEST GAME - విజేతలు",
        "help_title": "🤖 CHEST GAME - ఆదేశాలు",
        "help_desc": "CHEST GAME కోసం అందుబాటులో ఉన్న అన్ని ఆదేశాలు",
        "admin_commands": "🛠️ అడ్మిన్ ఆదేశాలు",
        "admin_list": "`/creategame` - ఆటను సృష్టించి ప్రారంభించండి\n`/hint [text]` - సూచన పొందండి\n`/status` - బాట్ స్థితి\n`/language [code]` - భాషను మార్చండి",
        "public_commands": "📊 పబ్లిక్ ఆదేశాలు",
        "public_list": "`/price` - బహుమతులు చూడండి\n`/games` - గేమ్‌ల జాబితా\n`/winners` - విజేతలను చూడండి\n`/help` - సహాయ మెనూ",
        "how_to_play": "🎮 ఎలా ఆడాలి",
        "how_to_play_desc": "ఆట సృష్టించబడిన ఛానెల్‌లో రహస్య పదాన్ని పంపండి!",
        "prefix_commands": "📝 ప్రిఫిక్స్ ఆదేశాలు",
        "prefix_list": "`!help` - /help వలె అదే",
        "lang_only_admin": "❌ నిర్వాహకులు మాత్రమే భాషను మార్చగలరు.",
        "lang_current": "🌐 ప్రస్తుత భాష: **{lang}**",
        "lang_set": "✅ భాష **{lang}** కి సెట్ చేయబడింది!",
        "lang_invalid": "❌ చెల్లని భాషా కోడ్.",
        "lang_available": "అందుబాటులో ఉన్న భాషలు: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "వినియోగం: `/language en` లేదా `/language te`",
        "congratulations": "🎉 అభినందనలు! 🎉",
        "found_word": "**{author}** రహస్య పదాన్ని కనుగొన్నారు!",
        "word": "📝 పదం",
        "total_wins": "🏅 మొత్తం విజయాలు",
        "game_id_label": "🏆 గేమ్ ID",
        "status_completed": "✅ స్థితి",
        "game_completed": "**ఆట పూర్తయింది!** 🎯",
        "victory_reply": "🎉 **{author}** **{reward}** గెలుచుకున్నారు! ఆట ఇప్పుడు ముగిసింది! 👏",
        "auto_closed": "CHEST GAME - ఆట స్వయంచాలకంగా ముగిసింది",
        "game_not_found": "❌ గేమ్ `{id}` కనుగొనబడలేదు.",
        "no_active_channel": "❌ ఈ ఛానెల్‌లో యాక్టివ్ గేమ్‌లు లేవు.",
        "invalid_image": "❌ ఫైల్ చిత్రం (jpg, png, gif, webp) అయి ఉండాలి.",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} అక్షరాలు",
        "bot_ping": "🏓 పాంగ్! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 బాట్ విజయవంతంగా పునఃప్రారంభించబడింది!",
        "hint_length": "📏 {count} అక్షరాలు",
        "hint_starts": "🔤 **{letter}** తో ప్రారంభమవుతుంది",
        "hint_ends": "🔚 **{letter}** తో ముగుస్తుంది",
        "hint_vowels": "🔊 {count} అచ్చులు",
        "hint_consonants": "🔇 {count} హల్లులు",
        "hint_unique": "📊 {count} ప్రత్యేక అక్షరాలు",
        "hint_double": "🔄 {text} జంట అక్షరాలు",
        "hint_vowel_pos": "📍 మొదటి అచ్చు స్థానం **{pos}** వద్ద ఉంది",
        "hint_middle": "🎯 మధ్య అక్షరం: **{letter}**",
        "hint_rhymes": "📌 **{text}** తో ప్రాస కలుస్తుంది",
        "hint_characters": "🔎 మొత్తం {count} అక్షరాలు",
        "contains": "కలిగి ఉంది",
        "no_double": "లేదు",
        "not_activated": "❌ ఈ సర్వర్ CHEST GAMEని సక్రియం చేయలేదు. లైసెన్స్ కీతో సక్రియం చేయడానికి మా వెబ్ ప్యానెల్‌ని సందర్శించండి: {panelUrl}"
    },
    "tr": {
        "name": "Türkçe",
        "admin_only": "❌ Bu komutu kullanmak için yönetici olmalısınız.",
        "game_created_private": "🔒 Oyun Oluşturuldu ve Başlatıldı!",
        "game_created_desc": "Oyun oluşturuldu ve **hemen aktif** edildi!",
        "game_id": "🆔 Oyun ID",
        "secret_word": "🔐 Gizli Kelime",
        "main_hint": "💡 Ana İpucu",
        "reward": "🎁 Ödül",
        "duration": "⏰ Süre",
        "max_attempts": "❌ {author}, bu oyun için maksimum deneme sınırını aştınız!",
        "unlimited": "Sınırsız",
        "channel": "📡 Kanal",
        "one_win_only": "⚠️ Tek Kazanan",
        "one_win_desc": "Kazanıldığında oyun otomatik olarak silinecektir!",
        "image": "🖼️ Resim",
        "view_image": "[Resmi görüntüle]",
        "only_you": "CHEST GAME - Bunu sadece siz görebilirsiniz",
        "game_started": "🎮 Yeni CHEST GAME Başladı!",
        "hint_label": "**💡 İpucu:**",
        "word_length": "📏 Kelime Uzunluğu",
        "letters": "harf",
        "ends": "⏰ Bitiş",
        "winner_be_first": "Gizli kelimeyi ilk bulan siz olun!",
        "first_wins": "CHEST GAME - İlk doğru cevap kazanır!",
        "game_started_public": "🆕 **{user}** yeni bir CHEST GAME başlattı! Kazanmak için gizli kelimeyi bulun!",
        "no_hint": "İpucu verilmedi",
        "no_reward": "Ödül yok",
        "hint_only_admin": "❌ Sadece yöneticiler ipucu verebilir.",
        "no_active_games": "❌ Bu kanalda aktif oyun yok.",
        "new_hint": "🔍 Yeni İpucu!",
        "hint_type": "ℹ️ İpucu Türü",
        "random_hardcoded": "Rastgele ipucu",
        "custom_hint": "Özel ipucu",
        "total_hints": "📊 Toplam Mevcut İpuçları",
        "hint_count": "{count} toplam ipucu",
        "price_title": "💰 Bot için Fiyatlar!",
        "price_desc": "İşte CHEST GAME'de kazanabileceğiniz tüm ödüller!",
        "how_to_win": "🎮 Ödüller nasıl alınır?",
        "how_to_win_desc": "Satın almak için bir bilet oluşturun!",
        "powered_by": "CHEST GAME - RAFILEVRAI & ZM tarafından geliştirildi",
        "status_title": "📊 CHEST GAME - Bot Durumu",
        "active_total": "🎮 Aktif Oyunlar (Toplam)",
        "active_channel": "🎮 Aktif Oyunlar (Bu Kanal)",
        "completed_games": "🏆 Tamamlanan Oyunlar",
        "winners_count": "🏆 Kazananlar",
        "attempts_count": "📝 Denemeler",
        "servers_count": "🌐 Sunucular",
        "no_games": "❌ Bu kanalda oyun yok.",
        "games_title": "🎮 <#{channel}> içindeki CHEST GAMES",
        "active_label": "🟢 Aktif ({count})",
        "completed_label": "✅ Tamamlandı ({count})",
        "inactive_label": "🔴 Pasif ({count})",
        "finished": "Bitti",
        "none": "Yok",
        "and_more": "... ve {count} tane daha",
        "no_winners_game": "❌ `{id}` oyunu için kazanan yok",
        "no_winners": "❌ Henüz kazanan yok.",
        "winners_title": "🏆 CHEST GAME - Kazananlar",
        "help_title": "🤖 CHEST GAME - Komutlar",
        "help_desc": "CHEST GAME için mevcut tüm komutlar",
        "admin_commands": "🛠️ Yönetici Komutları",
        "admin_list": "`/creategame` - Oyun oluştur ve başlat\n`/hint [metin]` - İpucu al\n`/status` - Bot durumu\n`/language [kod]` - Bot dilini değiştir",
        "public_commands": "📊 Genel Komutlar",
        "public_list": "`/price` - Ödülleri göster\n`/games` - Oyunları listele\n`/winners` - Kazananları göster\n`/help` - Yardım menüsü",
        "how_to_play": "🎮 Nasıl Oynanır",
        "how_to_play_desc": "CHEST GAME'in oluşturulduğu kanala gizli kelimeyi gönderin!",
        "prefix_commands": "📝 Ön Ek Komutları",
        "prefix_list": "`!help` - /help ile aynı",
        "lang_only_admin": "❌ Sadece yöneticiler dili değiştirebilir.",
        "lang_current": "🌐 Geçerli dil: **{lang}**",
        "lang_set": "✅ Dil **{lang}** olarak ayarlandı!",
        "lang_invalid": "❌ Geçersiz dil kodu.",
        "lang_available": "Mevcut diller: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "Kullanım: `/language en` veya `/language tr`",
        "congratulations": "🎉 Tebrikler! 🎉",
        "found_word": "**{author}** gizli kelimeyi buldu!",
        "word": "📝 Kelime",
        "total_wins": "🏅 Toplam Galibiyet",
        "game_id_label": "🏆 Oyun ID",
        "status_completed": "✅ Durum",
        "game_completed": "**Oyun Tamamlandı!** 🎯",
        "victory_reply": "🎉 **{author}**, **{reward}** kazandı! Oyun kapandı! 👏",
        "auto_closed": "CHEST GAME - Oyun otomatik olarak kapatıldı",
        "game_not_found": "❌ `{id}` numaralı oyun bulunamadı.",
        "no_active_channel": "❌ Bu kanalda aktif oyun yok.",
        "invalid_image": "❌ Dosya bir resim olmalıdır (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} harf",
        "bot_ping": "🏓 Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 Bot başarıyla yeniden başlatıldı!",
        "hint_length": "📏 {count} harf",
        "hint_starts": "🔤 **{letter}** ile başlıyor",
        "hint_ends": "🔚 **{letter}** ile bitiyor",
        "hint_vowels": "🔊 {count} sesli harf",
        "hint_consonants": "🔇 {count} sessiz harf",
        "hint_unique": "📊 {count} benzersiz harf",
        "hint_double": "🔄 {text} çift harf",
        "hint_vowel_pos": "📍 İlk sesli harf konumu: **{pos}**",
        "hint_middle": "🎯 Ortadaki harf: **{letter}**",
        "hint_rhymes": "📌 **{text}** ile kafiyeli",
        "hint_characters": "🔎 Toplam {count} karakter",
        "contains": "İçerir",
        "no_double": "İçermez",
        "not_activated": "❌ Bu sunucu CHEST GAME'i etkinleştirmedi. Bir lisans anahtarıyla etkinleştirmek için web panelimizi ziyaret edin: {panelUrl}"
    },
    "ta": {
        "name": "தமிழ்",
        "admin_only": "❌ இந்த கட்டளையைப் பயன்படுத்த நீங்கள் நிர்வாகியாக இருக்க வேண்டும்.",
        "game_created_private": "🔒 விளையாட்டு உருவாக்கப்பட்டு தொடங்கப்பட்டது!",
        "game_created_desc": "விளையாட்டு உருவாக்கப்பட்டு **உடனடியாக செயலில் உள்ளது**!",
        "game_id": "🆔 விளையாட்டு ID",
        "secret_word": "🔐 ரகசிய சொல்",
        "main_hint": "💡 முக்கிய குறிப்பு",
        "reward": "🎁 பரிசு",
        "duration": "⏰ காலம்",
        "max_attempts": "❌ {author}, இந்த விளையாட்டுக்கான அதிகபட்ச முயற்சிகளை நீங்கள் தாண்டிவிட்டீர்கள்!",
        "unlimited": "வரம்பற்றது",
        "channel": "📡 சேனல்",
        "one_win_only": "⚠️ ஒரு வெற்றி மட்டுமே",
        "one_win_desc": "வென்றவுடன் விளையாட்டு தானாகவே நீக்கப்படும்!",
        "image": "🖼️ படம்",
        "view_image": "[படத்தைப் பார்க்கவும்]",
        "only_you": "CHEST GAME - இதை நீங்கள் மட்டுமே பார்க்க முடியும்",
        "game_started": "🎮 புதிய CHEST GAME தொடங்கியது!",
        "hint_label": "**💡 குறிப்பு:**",
        "word_length": "📏 சொல் நீளம்",
        "letters": "எழுத்துக்கள்",
        "ends": "⏰ முடிகிறது",
        "winner_be_first": "ரகசிய சொல்லைக் கண்டுபிடிக்கும் முதல் நபராக இருங்கள்!",
        "first_wins": "CHEST GAME - முதல் சரியான விடை வெற்றி பெறும்!",
        "game_started_public": "🆕 **{user}** புதிய CHEST GAMEஐத் தொடங்கினார்! வெற்றிபெற ரகசிய சொல்லைக் கண்டறியவும்!",
        "no_hint": "குறிப்பு எதுவும் வழங்கப்படவில்லை",
        "no_reward": "பரிசு இல்லை",
        "hint_only_admin": "❌ நிர்வாகிகள் மட்டுமே குறிப்புகளை வழங்க முடியும்.",
        "no_active_games": "❌ இந்த சேனலில் செயலில் உள்ள விளையாட்டுகள் எதுவும் இல்லை.",
        "new_hint": "🔍 புதிய குறிப்பு!",
        "hint_type": "ℹ️ குறிப்பு வகை",
        "random_hardcoded": "சீரற்ற குறிப்பு",
        "custom_hint": "தனிப்பயன் குறிப்பு",
        "total_hints": "📊 கிடைக்கும் மொத்த குறிப்புகள்",
        "hint_count": "மொத்தம் {count} குறிப்புகள்",
        "price_title": "💰 பாட்டின் விலைகள்!",
        "price_desc": "CHEST GAMEஇல் நீங்கள் வெல்லக்கூடிய அனைத்து பரிசுகளும் இங்கே உள்ளன!",
        "how_to_win": "🎮 பரிசுகளை எவ்வாறு பெறுவது?",
        "how_to_win_desc": "வாங்க ஒரு டிக்கெட்டை உருவாக்கவும்!",
        "powered_by": "CHEST GAME - RAFILEVRAI & ZM மூலம் இயக்கப்படுகிறது",
        "status_title": "📊 CHEST GAME - பாட் நிலை",
        "active_total": "🎮 செயலில் உள்ள விளையாட்டுகள் (மொத்தம்)",
        "active_channel": "🎮 செயலில் உள்ள விளையாட்டுகள் (இந்த சேனல்)",
        "completed_games": "🏆 முடிந்த விளையாட்டுகள்",
        "winners_count": "🏆 வெற்றியாளர்கள்",
        "attempts_count": "📝 முயற்சிகள்",
        "servers_count": "🌐 சேவையகங்கள்",
        "no_games": "❌ இந்த சேனலில் விளையாட்டுகள் இல்லை.",
        "games_title": "🎮 <#{channel}> இல் CHEST GAMES",
        "active_label": "🟢 செயலில் உள்ளது ({count})",
        "completed_label": "✅ முடிந்தது ({count})",
        "inactive_label": "🔴 செயலற்றது ({count})",
        "finished": "முடிந்தது",
        "none": "எதுவுமில்லை",
        "and_more": "... மேலும் {count}",
        "no_winners_game": "❌ விளையாட்டு `{id}`க்கு வெற்றியாளர்கள் இல்லை",
        "no_winners": "❌ இதுவரை வெற்றியாளர்கள் இல்லை.",
        "winners_title": "🏆 CHEST GAME - வெற்றியாளர்கள்",
        "help_title": "🤖 CHEST GAME - கட்டளைகள்",
        "help_desc": "CHEST GAMEஇல் கிடைக்கும் அனைத்து கட்டளைகளும்",
        "admin_commands": "🛠️ நிர்வாகி கட்டளைகள்",
        "admin_list": "`/creategame` - விளையாட்டை உருவாக்கி தொடங்குங்கள்\n`/hint [text]` - குறிப்பைப் பெறுங்கள்\n`/status` - பாட் நிலை\n`/language [code]` - மொழியை மாற்றவும்",
        "public_commands": "📊 பொது கட்டளைகள்",
        "public_list": "`/price` - பரிசுகளைப் பார்க்கவும்\n`/games` - விளையாட்டுகளின் பட்டியல்\n`/winners` - வெற்றியாளர்களைப் பார்க்கவும்\n`/help` - உதவி மெனு",
        "how_to_play": "🎮 விளையாடுவது எப்படி",
        "how_to_play_desc": "விளையாட்டு உருவாக்கப்பட்ட சேனலில் ரகசிய சொல்லை அனுப்பவும்!",
        "prefix_commands": "📝 முன்னொட்டு கட்டளைகள்",
        "prefix_list": "`!help` - /help போலவே",
        "lang_only_admin": "❌ நிர்வாகிகள் மட்டுமே மொழியை மாற்ற முடியும்.",
        "lang_current": "🌐 தற்போதைய மொழி: **{lang}**",
        "lang_set": "✅ மொழி **{lang}** என அமைக்கப்பட்டது!",
        "lang_invalid": "❌ தவறான மொழிக் குறியீடு.",
        "lang_available": "கிடைக்கும் மொழிகள்: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "பயன்பாடு: `/language en` அல்லது `/language ta`",
        "congratulations": "🎉 வாழ்த்துக்கள்! 🎉",
        "found_word": "**{author}** ரகசிய சொல்லைக் கண்டுபிடித்தார்!",
        "word": "📝 சொல்",
        "total_wins": "🏅 மொத்த வெற்றிகள்",
        "game_id_label": "🏆 விளையாட்டு ID",
        "status_completed": "✅ நிலை",
        "game_completed": "**விளையாட்டு முடிந்தது!** 🎯",
        "victory_reply": "🎉 **{author}** **{reward}** வென்றார்! விளையாட்டு முடிந்தது! 👏",
        "auto_closed": "CHEST GAME - விளையாட்டு தானாகவே மூடப்பட்டது",
        "game_not_found": "❌ விளையாட்டு `{id}` கிடைக்கவில்லை.",
        "no_active_channel": "❌ இந்த சேனலில் செயலில் உள்ள விளையாட்டுகள் எதுவும் இல்லை.",
        "invalid_image": "❌ கோப்பு படமாக இருக்க வேண்டும் (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} எழுத்துக்கள்",
        "bot_ping": "🏓 பாங்! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 பாட் வெற்றிகரமாக மறுதொடக்கம் செய்யப்பட்டது!",
        "hint_length": "📏 {count} எழுத்துக்கள்",
        "hint_starts": "🔤 **{letter}** இல் தொடங்குகிறது",
        "hint_ends": "🔚 **{letter}** இல் முடிகிறது",
        "hint_vowels": "🔊 {count} உயிரெழுத்துக்கள்",
        "hint_consonants": "🔇 {count} மெய்யெழுத்துக்கள்",
        "hint_unique": "📊 {count} தனித்துவமான எழுத்துக்கள்",
        "hint_double": "🔄 {text} இரட்டை எழுத்துக்கள்",
        "hint_vowel_pos": "📍 முதல் உயிரெழுத்து நிலை: **{pos}**",
        "hint_middle": "🎯 நடு எழுத்து: **{letter}**",
        "hint_rhymes": "📌 **{text}** உடன் எதுகை கொண்டது",
        "hint_characters": "🔎 மொத்தம் {count} எழுத்துக்கள்",
        "contains": "உள்ளது",
        "no_double": "இல்லை",
        "not_activated": "❌ இந்த சர்வர் CHEST GAME ஐ செயல்படுத்தவில்லை. உரிம விசையுடன் செயல்படுத்த எங்கள் வலை பேனலைப் பார்வையிடவும்: {panelUrl}"
    },
    "yue": {
        "name": "廣東話",
        "admin_only": "❌ 你必須係管理員先可以用呢個指令。",
        "game_created_private": "🔒 遊戲已建立並開始！",
        "game_created_desc": "遊戲已經建立，**即時生效**！",
        "game_id": "🆔 遊戲 ID",
        "secret_word": "🔐 神秘字詞",
        "main_hint": "💡 主要提示",
        "reward": "🎁 獎勵",
        "duration": "⏰ 限時",
        "max_attempts": "❌ {author}，你已經超過咗呢個遊戲嘅最大嘗試次數！",
        "unlimited": "無限制",
        "channel": "📡 頻道",
        "one_win_only": "⚠️ 只有一位贏家",
        "one_win_desc": "有人獲勝之後遊戲會自動刪除！",
        "image": "🖼️ 圖片",
        "view_image": "[查看圖片]",
        "only_you": "CHEST GAME - 只有你睇到呢個訊息",
        "game_started": "🎮 全新 CHEST GAME 開始咗！",
        "hint_label": "**💡 提示：**",
        "word_length": "📏 字詞長度",
        "letters": "個字母/字",
        "ends": "⏰ 結束時間",
        "winner_be_first": "做第一個搵出神秘字詞嘅人！",
        "first_wins": "CHEST GAME - 第一個答啱嘅人獲勝！",
        "game_started_public": "🆕 **{user}** 開咗個新嘅 CHEST GAME！快啲搵出神秘字詞贏取獎勵！",
        "no_hint": "無提供提示",
        "no_reward": "無獎勵",
        "hint_only_admin": "❌ 只有管理員可以提供提示。",
        "no_active_games": "❌ 呢個頻道無進行緊嘅遊戲。",
        "new_hint": "🔍 新提示！",
        "hint_type": "ℹ️ 提示類型",
        "random_hardcoded": "隨機提示",
        "custom_hint": "自訂提示",
        "total_hints": "📊 可用提示總數",
        "hint_count": "總共有 {count} 個提示",
        "price_title": "💰 機器人價目表！",
        "price_desc": "以下係你喺 CHEST GAME 可以贏取嘅所有獎勵！",
        "how_to_win": "🎮 點樣獲取獎勵？",
        "how_to_win_desc": "開單（Ticket）購買！",
        "powered_by": "CHEST GAME - 由 RAFILEVRAI & ZM 提供技術支援",
        "status_title": "📊 CHEST GAME - 機器人狀態",
        "active_total": "🎮 進行中嘅遊戲（總計）",
        "active_channel": "🎮 進行中嘅遊戲（本頻道）",
        "completed_games": "🏆 已完成嘅遊戲",
        "winners_count": "🏆 獲勝人數",
        "attempts_count": "📝 嘗試次數",
        "servers_count": "🌐 伺服器數量",
        "no_games": "❌ 呢個頻道無 CHEST GAME。",
        "games_title": "🎮 <#{channel}> 嘅 CHEST GAMES",
        "active_label": "🟢 進行中 ({count})",
        "completed_label": "✅ 已完成 ({count})",
        "inactive_label": "🔴 未啟用 ({count})",
        "finished": "已結束",
        "none": "無",
        "and_more": "... 同埋其餘 {count} 個",
        "no_winners_game": "❌ 遊戲 `{id}` 仲未有人贏",
        "no_winners": "❌ 仲未有人贏過。",
        "winners_title": "🏆 CHEST GAME - 贏家名單",
        "help_title": "🤖 CHEST GAME - 指令一覽",
        "help_desc": "CHEST GAME 所有可用指令",
        "admin_commands": "🛠️ 管理員指令",
        "admin_list": "`/creategame` - 建立並開始遊戲\n`/hint [text]` - 獲取提示\n`/status` - 機器人狀態\n`/language [code]` - 更改語言",
        "public_commands": "📊 公開指令",
        "public_list": "`/price` - 查看獎勵列表\n`/games` - 遊戲列表\n`/winners` - 查看贏家\n`/help` - 幫助選單",
        "how_to_play": "🎮 玩法說明",
        "how_to_play_desc": "喺建立 CHEST GAME 嘅頻道入面發送神秘字詞！",
        "prefix_commands": "📝 前綴指令",
        "prefix_list": "`!help` - 同 /help 一樣",
        "lang_only_admin": "❌ 只有管理員可以更改語言。",
        "lang_current": "🌐 當前語言：**{lang}**",
        "lang_set": "✅ 語言已設定為 **{lang}**！",
        "lang_invalid": "❌ 無效嘅語言代碼。",
        "lang_available": "可用語言：`en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "用法：`/language en` 或 `/language yue`",
        "congratulations": "🎉 恭喜晒！ 🎉",
        "found_word": "**{author}** 搵出咗神秘字詞！",
        "word": "📝 字詞",
        "total_wins": "🏅 總勝場",
        "game_id_label": "🏆 遊戲 ID",
        "status_completed": "✅ 狀態",
        "game_completed": "**遊戲完成！** 🎯",
        "victory_reply": "🎉 **{author}** 贏取咗 **{reward}**！遊戲正式結束！ 👏",
        "auto_closed": "CHEST GAME - 遊戲已自動結束",
        "game_not_found": "❌ 搵唔到遊戲 `{id}`。",
        "no_active_channel": "❌ 呢個頻道無進行緊嘅遊戲。",
        "invalid_image": "❌ 檔案必須係圖片格式（jpg, png, gif, webp）。",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} 個字母/字",
        "bot_ping": "🏓 Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 機器人重啟成功！",
        "hint_length": "📏 {count} 個字母",
        "hint_starts": "🔤 開頭係 **{letter}**",
        "hint_ends": "🔚 結尾係 **{letter}**",
        "hint_vowels": "🔊 {count} 個元音",
        "hint_consonants": "🔇 {count} 個輔音",
        "hint_unique": "📊 {count} 個唔重複字母",
        "hint_double": "🔄 {text} 雙重疊字母",
        "hint_vowel_pos": "📍 第一個元音喺第 **{pos}** 位",
        "hint_middle": "🎯 中間字母：**{letter}**",
        "hint_rhymes": "📌 同 **{text}** 押韻",
        "hint_characters": "🔎 總共 {count} 個字符",
        "contains": "包含",
        "no_double": "無",
        "not_activated": "❌ 呢個伺服器尚未啟用 CHEST GAME。請前往我哋嘅網頁控制台輸入金鑰啟用：{panelUrl}"
    },
    "vi": {
        "name": "Tiếng Việt",
        "admin_only": "❌ Bạn phải là quản trị viên để sử dụng lệnh này.",
        "game_created_private": "🔒 Trò chơi đã được tạo & bắt đầu!",
        "game_created_desc": "Trò chơi đã được tạo và **hoạt động ngay lập tức**!",
        "game_id": "🆔 ID Trò chơi",
        "secret_word": "🔐 Từ bí mật",
        "main_hint": "💡 Gợi ý chính",
        "reward": "🎁 Phần thưởng",
        "duration": "⏰ Thời lượng",
        "max_attempts": "❌ {author}, bạn đã vượt quá số lần thử tối đa cho trò chơi này!",
        "unlimited": "Không giới hạn",
        "channel": "📡 Kênh",
        "one_win_only": "⚠️ Chỉ một người chiến thắng",
        "one_win_desc": "Trò chơi sẽ tự động xóa khi có người chiến thắng!",
        "image": "🖼️ Hình ảnh",
        "view_image": "[Xem hình ảnh]",
        "only_you": "CHEST GAME - Chỉ bạn mới thấy thông báo này",
        "game_started": "🎮 CHEST GAME mới đã bắt đầu!",
        "hint_label": "**💡 Gợi ý:**",
        "word_length": "📏 Độ dài từ",
        "letters": "chữ cái",
        "ends": "⏰ Kết thúc lúc",
        "winner_be_first": "Hãy là người đầu tiên tìm ra từ bí mật!",
        "first_wins": "CHEST GAME - Câu trả lời đúng đầu tiên sẽ chiến thắng!",
        "game_started_public": "🆕 **{user}** đã bắt đầu một CHEST GAME mới! Hãy tìm từ bí mật để chiến thắng!",
        "no_hint": "Không có gợi ý",
        "no_reward": "Không có phần thưởng",
        "hint_only_admin": "❌ Chỉ quản trị viên mới có thể đưa ra gợi ý.",
        "no_active_games": "❌ Không có trò chơi nào đang hoạt động trong kênh này.",
        "new_hint": "🔍 Gợi ý mới!",
        "hint_type": "ℹ️ Loại gợi ý",
        "random_hardcoded": "Gợi ý ngẫu nhiên",
        "custom_hint": "Gợi ý tùy chỉnh",
        "total_hints": "📊 Tổng số gợi ý có sẵn",
        "hint_count": "Tổng cộng {count} gợi ý",
        "price_title": "💰 Bảng giá cho bot!",
        "price_desc": "Dưới đây là tất cả các phần thưởng bạn có thể giành được trong CHEST GAME!",
        "how_to_win": "🎮 Làm thế nào để nhận phần thưởng?",
        "how_to_win_desc": "Tạo ticket để mua!",
        "powered_by": "CHEST GAME - Được phát triển bởi RAFILEVRAI & ZM",
        "status_title": "📊 CHEST GAME - Trạng thái Bot",
        "active_total": "🎮 Trò chơi đang chạy (Tổng số)",
        "active_channel": "🎮 Trò chơi đang chạy (Kênh này)",
        "completed_games": "🏆 Trò chơi đã hoàn thành",
        "winners_count": "🏆 Người chiến thắng",
        "attempts_count": "📝 Lượt thử",
        "servers_count": "🌐 Máy chủ",
        "no_games": "❌ Không có trò chơi nào trong kênh này.",
        "games_title": "🎮 CHEST GAMES trong <#{channel}>",
        "active_label": "🟢 Đang hoạt động ({count})",
        "completed_label": "✅ Đã hoàn thành ({count})",
        "inactive_label": "🔴 Không hoạt động ({count})",
        "finished": "Đã kết thúc",
        "none": "Không có",
        "and_more": "... và thêm {count}",
        "no_winners_game": "❌ Không có người chiến thắng cho trò chơi `{id}`",
        "no_winners": "❌ Chưa có người chiến thắng nào.",
        "winners_title": "🏆 CHEST GAME - Người chiến thắng",
        "help_title": "🤖 CHEST GAME - Các lệnh",
        "help_desc": "Dưới đây là tất cả các lệnh có sẵn cho CHEST GAME",
        "admin_commands": "🛠️ Lệnh quản trị viên",
        "admin_list": "`/creategame` - Tạo và bắt đầu trò chơi\n`/hint [text]` - Nhận gợi ý\n`/status` - Trạng thái bot\n`/language [code]` - Đổi ngôn ngữ bot",
        "public_commands": "📊 Lệnh công khai",
        "public_list": "`/price` - Xem phần thưởng\n`/games` - Danh sách trò chơi\n`/winners` - Danh sách người thắng\n`/help` - Menu trợ giúp",
        "how_to_play": "🎮 Cách chơi",
        "how_to_play_desc": "Gửi từ bí mật vào kênh nơi CHEST GAME được tạo!",
        "prefix_commands": "📝 Lệnh tiền tố",
        "prefix_list": "`!help` - Giống như /help",
        "lang_only_admin": "❌ Chỉ quản trị viên mới có thể thay đổi ngôn ngữ.",
        "lang_current": "🌐 Ngôn ngữ hiện tại: **{lang}**",
        "lang_set": "✅ Đã đặt ngôn ngữ thành **{lang}**!",
        "lang_invalid": "❌ Mã ngôn ngữ không hợp lệ.",
        "lang_available": "Các ngôn ngữ có sẵn: `en`, `zh`, `hi`, `es`, `fr`, `ar`, `bn`, `pt`, `ru`, `ur`, `id`, `de`, `ja`, `pcm`, `mr`, `te`, `tr`, `ta`, `yue`, `vi`",
        "lang_usage": "Cách dùng: `/language en` hoặc `/language vi`",
        "congratulations": "🎉 Xin chúc mừng! 🎉",
        "found_word": "**{author}** đã tìm ra từ bí mật!",
        "word": "📝 Từ",
        "total_wins": "🏅 Tổng số chiến thắng",
        "game_id_label": "🏆 ID Trò chơi",
        "status_completed": "✅ Trạng thái",
        "game_completed": "**Trò chơi hoàn tất!** 🎯",
        "victory_reply": "🎉 **{author}** đã thắng **{reward}**! Trò chơi đã kết thúc! 👏",
        "auto_closed": "CHEST GAME - Trò chơi đã tự động đóng",
        "game_not_found": "❌ Không tìm thấy trò chơi `{id}`.",
        "no_active_channel": "❌ Không có trò chơi nào đang hoạt động trong kênh này.",
        "invalid_image": "❌ Tệp phải là định dạng hình ảnh (jpg, png, gif, webp).",
        "game_clue": "💡 {clue}",
        "game_reward": "🎁 {reward}",
        "game_id_display": "🆔 `{id}`",
        "word_length_display": "📏 {length} chữ cái",
        "bot_ping": "🏓 Pong! **{ping}ms** | Discord.js v{version} | Node.js v{node}",
        "bot_restart": "🔄 Khởi động lại bot thành công!",
        "hint_length": "📏 {count} chữ cái",
        "hint_starts": "🔤 Bắt đầu bằng **{letter}**",
        "hint_ends": "🔚 Kết thúc bằng **{letter}**",
        "hint_vowels": "🔊 {count} nguyên âm",
        "hint_consonants": "🔇 {count} phụ âm",
        "hint_unique": "📊 {count} chữ cái duy nhất",
        "hint_double": "🔄 {text} chữ cái kép",
        "hint_vowel_pos": "📍 Nguyên âm đầu tiên ở vị trí **{pos}**",
        "hint_middle": "🎯 Chữ cái ở giữa: **{letter}**",
        "hint_rhymes": "📌 Vần với **{text}**",
        "hint_characters": "🔎 Tổng cộng {count} ký tự",
        "contains": "Có",
        "no_double": "Không có",
        "not_activated": "❌ Máy chủ này chưa kích hoạt CHEST GAME. Vui lòng truy cập bảng điều khiển web để kích hoạt bằng khóa bản quyền: {panelUrl}"
    }
};

// Obtenir la langue configurée pour un serveur (stockée dans SQLite)
function getGuildLanguage(guildId) {
    return db.getGuildLanguage(guildId);
}

// Définir la langue pour un serveur
function setGuildLanguage(guildId, lang) {
    db.setGuildLanguage(guildId, lang);
}

// Fonction de traduction avec fallback automatique sur l'anglais et remplacement des variables
function t(guildId, key, replacements = {}) {
    const lang = getGuildLanguage(guildId);
    let text = TRANSLATIONS[lang]?.[key];
    
    if (!text) {
        text = TRANSLATIONS['en']?.[key];
    }
    
    if (!text) {
        text = key;
    }
    
    for (const [placeholder, value] of Object.entries(replacements)) {
        text = text.replace(new RegExp(`{${placeholder}}`, 'g'), value);
    }
    return text;
}

// ============================================================
//  INDICES AUTOMATIQUES ET ALÉATOIRES
// ============================================================
function getHardcodedHints(game, lang = 'en') {
    const secret = game.secret;
    const tempGuild = 'temp_guild';
    
    return [
        t(tempGuild, 'hint_length', { count: secret.length }),
        t(tempGuild, 'hint_starts', { letter: secret.charAt(0).toUpperCase() }),
        t(tempGuild, 'hint_ends', { letter: secret.charAt(secret.length - 1).toUpperCase() }),
        t(tempGuild, 'hint_vowels', { count: (secret.match(/[aeiouy]/gi) || []).length }),
        t(tempGuild, 'hint_consonants', { count: (secret.match(/[bcdfghjklmnpqrstvwxyz]/gi) || []).length }),
        t(tempGuild, 'hint_unique', { count: new Set(secret.toLowerCase().split('')).size }),
        t(tempGuild, 'hint_double', { text: secret.match(/(.)\1/g) ? t(tempGuild, 'contains') : t(tempGuild, 'no_double') }),
        t(tempGuild, 'hint_vowel_pos', { pos: secret.search(/[aeiouy]/i) + 1 }),
        t(tempGuild, 'hint_middle', { letter: secret.charAt(Math.floor(secret.length / 2)).toUpperCase() }),
        t(tempGuild, 'hint_rhymes', { text: secret.slice(-3) }),
        t(tempGuild, 'hint_characters', { count: secret.length })
    ];
}

function getRandomHardcodedHint(game, lang = 'en') {
    const hints = getHardcodedHints(game, lang);
    const randomIndex = Math.floor(Math.random() * hints.length);
    return hints[randomIndex];
}

// ============================================================
//  CONFIGURATIONS DES PRIX / RÉCOMPENSES
// ============================================================
const PRICES = [
    { id: '1', name: '4 Euro', description: '€4.00', emoji: '💶' },
    { id: '2', name: '4 Garama', description: '4 GRM', emoji: '🪙' },
    { id: '3', name: '5 Ketchuru', description: '5 KCH', emoji: '🍅' },
    { id: '4', name: 'Nitro Classic', description: '1 Month Discord Nitro', emoji: '💎' }
];

// ============================================================
//  CLIENT DISCORD
// ============================================================
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences
    ]
});

// Cache anti-doublon pour le traitement des messages
const processedMessageIds = new Set();

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function isGameActive(game) {
    const now = new Date();
    const start = new Date(game.start);
    const end = new Date(game.end);
    return game.active && start <= now && now <= end;
}

// ============================================================
//  VÉRIFICATION DES MESSAGES EN TEMPS RÉEL (DEVINETTE)
// ============================================================
async function checkMessage(message) {
    if (message.author.bot) return;
    if (processedMessageIds.has(message.id)) return;
    processedMessageIds.add(message.id);
    
    // Nettoyage de la mémoire du cache
    if (processedMessageIds.size > 1000) {
        const toRemove = [...processedMessageIds].slice(0, 500);
        toRemove.forEach(id => processedMessageIds.delete(id));
    }

    const guildId = message.guildId;

    // Vérification de l'activation du serveur
    if (!db.isGuildActivated(guildId)) {
        return;
    }

    // Récupérer les jeux actifs dans ce salon depuis SQLite
    const activeGames = db.getActiveGamesInChannel(message.channelId);
    if (activeGames.length === 0) return;

    const content = message.content.trim().toLowerCase();
    const author = message.author.displayName || message.author.username;

    let wonGame = null;
    let winnerData = null;

    for (const game of activeGames) {
        const secret = game.secret.toLowerCase().trim();

        if (content.includes(secret) || content === secret) {
            // Vérification du nombre de tentatives max
            const currentAttempts = db.getPlayerAttempts(game.id, author);
            if (game.maxAttempts && currentAttempts >= game.maxAttempts) {
                await message.reply(t(guildId, 'max_attempts', { author }));
                continue;
            }

            const gameData = {
                id: game.id,
                secret: game.secret,
                clue: game.clue,
                reward: game.reward,
                imageUrl: game.imageUrl,
                createdBy: game.createdBy
            };

            // Enregistrement de la tentative réussie dans SQLite
            db.addGuess({
                id: generateId(),
                gameId: game.id,
                playerName: author,
                word: content,
                correct: true,
                date: new Date().toISOString(),
                source: 'discord'
            });

            // Enregistrement du gagnant dans SQLite
            db.addWinner({
                id: generateId(),
                gameId: game.id,
                playerName: author,
                word: game.secret,
                reward: game.reward,
                date: new Date().toISOString(),
                source: 'discord'
            });

            wonGame = game;
            winnerData = {
                author: author,
                game: gameData,
                totalWins: db.getPlayerWinsCount(author)
            };

            break;
        }
    }

    if (wonGame && winnerData) {
        // Suppression / clôture du jeu dans SQLite
        db.deleteGame(wonGame.id);

        const embed = new EmbedBuilder()
            .setTitle(t(guildId, 'congratulations'))
            .setDescription(t(guildId, 'found_word', { author: winnerData.author }))
            .addFields(
                { name: t(guildId, 'word'), value: winnerData.game.secret, inline: true },
                { name: t(guildId, 'main_hint'), value: winnerData.game.clue || t(guildId, 'no_hint'), inline: true },
                { name: t(guildId, 'reward'), value: winnerData.game.reward || t(guildId, 'no_reward'), inline: true },
                { name: t(guildId, 'total_wins'), value: `${winnerData.totalWins}`, inline: true },
                { name: t(guildId, 'game_id_label'), value: `\`${winnerData.game.id}\``, inline: true },
                { name: t(guildId, 'status_completed'), value: t(guildId, 'game_completed'), inline: true }
            )
            .setColor(0x22c55e)
            .setTimestamp()
            .setFooter({ text: t(guildId, 'auto_closed') });

        if (winnerData.game.imageUrl) {
            embed.setImage(winnerData.game.imageUrl);
        }

        await message.reply({
            content: t(guildId, 'victory_reply', { author: winnerData.author, reward: winnerData.game.reward }),
            embeds: [embed]
        });

        console.log(`✅ Victoire enregistrée : "${winnerData.author}" a trouvé "${winnerData.game.secret}" sur le serveur ${guildId}`);
    }
}

// ============================================================
//  DÉFINITION DES COMMANDES SLASH
// ============================================================
const commands = [
    {
        name: 'creategame',
        description: 'Create and start a new game (admin only)',
        options: [
            { name: 'secret', description: 'The secret word to find', type: 3, required: true },
            { name: 'hint', description: 'The main hint for players', type: 3, required: true },
            { name: 'reward', description: 'The reward for the winner', type: 3, required: true },
            { name: 'duration', description: 'Duration in minutes (default: 60)', type: 4, required: false },
            { name: 'attempts', description: 'Max attempts (default: unlimited)', type: 4, required: false },
            { name: 'image', description: 'Image to add (jpg, png, gif, webp)', type: 11, required: false }
        ]
    },
    {
        name: 'hint',
        description: 'Get a hint for the last game (admin only)',
        options: [
            { name: 'indice', description: 'Custom hint text (leave empty for random)', type: 3, required: false }
        ]
    },
    {
        name: 'price',
        description: 'Display all available prices and rewards'
    },
    {
        name: 'status',
        description: 'Display bot status'
    },
    {
        name: 'games',
        description: 'List all games in this channel'
    },
    {
        name: 'winners',
        description: 'Show winners of a game',
        options: [
            { name: 'id', description: 'The game ID (optional)', type: 3, required: false }
        ]
    },
    {
        name: 'language',
        description: 'Change bot language for this server (admin only)',
        options: [
            { name: 'lang', description: 'Language code (en, fr, es, etc.)', type: 3, required: true }
        ]
    },
    {
        name: 'help',
        description: 'Show all available commands'
    },
    {
        name: 'ping',
        description: 'Check bot latency and version'
    }
];

// ============================================================
//  GESTIONNAIRE DE COMMANDES SLASH (AVEC VÉRIFICATION LICENCE)
// ============================================================
async function handleSlashCommand(interaction) {
    const { commandName, options } = interaction;
    const isAdmin = interaction.member.permissions.has(PermissionsBitField.Flags.Administrator);
    const guildId = interaction.guildId;
    const lang = getGuildLanguage(guildId);

    // === VÉRIFICATION D'ACTIVATION DU SERVEUR ===
    // /ping et /help sont TOUJOURS disponibles gratuitement
    if (commandName !== 'ping' && commandName !== 'help') {
        if (!db.isGuildActivated(guildId)) {
            const notActivatedEmbed = new EmbedBuilder()
                .setTitle('CHEST GAME')
                .setDescription(t(guildId, 'not_activated', { panelUrl: BASE_URL }))
                .setColor(0xED4245)
                .setTimestamp()
                .setFooter({ text: t(guildId, 'powered_by') });

            await interaction.reply({ embeds: [notActivatedEmbed], ephemeral: true });
            return;
        }
    }

    // === /ping ===
    if (commandName === 'ping') {
        const ping = client.ws.ping;
        const embed = new EmbedBuilder()
            .setDescription(t(guildId, 'bot_ping', { 
                ping: ping, 
                version: version, 
                node: process.version 
            }))
            .setColor(0x5865F2)
            .setTimestamp()
            .setFooter({ text: t(guildId, 'powered_by') });
        
        await interaction.reply({ embeds: [embed] });
        return;
    }

    // === /creategame ===
    if (commandName === 'creategame') {
        if (!isAdmin) {
            await interaction.reply({ content: t(guildId, 'admin_only'), ephemeral: true });
            return;
        }

        const secret = options.getString('secret');
        const hint = options.getString('hint');
        const reward = options.getString('reward');
        const duration = options.getInteger('duration') || 60;
        const attempts = options.getInteger('attempts') || null;

        let imageUrl = null;
        const attachment = options.getAttachment('image');
        if (attachment) {
            const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
            if (validTypes.includes(attachment.contentType)) {
                imageUrl = attachment.url;
            } else {
                await interaction.reply({ content: t(guildId, 'invalid_image'), ephemeral: true });
                return;
            }
        }

        const now = new Date();
        const start = now.toISOString();
        const end = new Date(now.getTime() + duration * 60000).toISOString();

        const game = {
            id: generateId(),
            secret,
            clue: hint,
            reward: reward,
            start,
            end,
            maxAttempts: attempts,
            active: true,
            createdAt: now.toISOString(),
            createdBy: interaction.user.tag,
            channelId: interaction.channelId,
            imageUrl: imageUrl,
            guildId: guildId,
            completed: false
        };

        // Sauvegarde dans SQLite
        db.createGame(game);

        const privateEmbed = new EmbedBuilder()
            .setTitle(t(guildId, 'game_created_private'))
            .setDescription(t(guildId, 'game_created_desc'))
            .addFields(
                { name: t(guildId, 'game_id'), value: `\`${game.id}\``, inline: false },
                { name: t(guildId, 'secret_word'), value: `||${secret}||`, inline: true },
                { name: t(guildId, 'main_hint'), value: hint || t(guildId, 'no_hint'), inline: true },
                { name: t(guildId, 'reward'), value: reward || t(guildId, 'no_reward'), inline: true },
                { name: t(guildId, 'duration'), value: `${duration} minutes`, inline: true },
                { name: t(guildId, 'max_attempts'), value: attempts ? `${attempts}` : t(guildId, 'unlimited'), inline: true },
                { name: t(guildId, 'channel'), value: `<#${interaction.channelId}>`, inline: true },
                { name: t(guildId, 'one_win_only'), value: t(guildId, 'one_win_desc'), inline: true }
            )
            .setColor(0x5865F2)
            .setTimestamp()
            .setFooter({ text: t(guildId, 'only_you') });

        if (imageUrl) {
            privateEmbed.setThumbnail(imageUrl);
        }

        await interaction.reply({ embeds: [privateEmbed], ephemeral: true });

        const publicEmbed = new EmbedBuilder()
            .setTitle(t(guildId, 'game_started'))
            .setDescription(`${t(guildId, 'hint_label')} ${hint || t(guildId, 'no_hint')}`)
            .addFields(
                { name: t(guildId, 'word_length'), value: `**${secret.length}** ${t(guildId, 'letters')}`, inline: true },
                { name: t(guildId, 'reward'), value: reward || t(guildId, 'no_reward'), inline: true },
                { name: t(guildId, 'ends'), value: new Date(end).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US'), inline: true },
                { name: t(guildId, 'game_id'), value: `\`${game.id}\``, inline: false },
                { name: t(guildId, 'winner_be_first'), value: ' ', inline: false }
            )
            .setColor(0x22c55e)
            .setTimestamp()
            .setFooter({ text: t(guildId, 'first_wins') });

        if (imageUrl) {
            publicEmbed.setImage(imageUrl);
        }

        await interaction.channel.send({
            content: t(guildId, 'game_started_public', { user: interaction.user }),
            embeds: [publicEmbed]
        });

        return;
    }

    // === /hint ===
    if (commandName === 'hint') {
        if (!isAdmin) {
            await interaction.reply({ content: t(guildId, 'hint_only_admin'), ephemeral: true });
            return;
        }

        const activeGames = db.getActiveGamesInChannel(interaction.channelId);
        
        if (activeGames.length === 0) {
            await interaction.reply({ content: t(guildId, 'no_active_games'), ephemeral: false });
            return;
        }

        const lastGame = activeGames.reduce((latest, current) => {
            return new Date(current.createdAt) > new Date(latest.createdAt) ? current : latest;
        });

        const customHint = options.getString('indice');
        let selectedHint;
        let hintType;
        
        if (customHint) {
            selectedHint = customHint;
            hintType = t(guildId, 'custom_hint');
        } else {
            selectedHint = getRandomHardcodedHint(lastGame, lang);
            hintType = t(guildId, 'random_hardcoded');
        }
        
        const embed = new EmbedBuilder()
            .setTitle(t(guildId, 'new_hint'))
            .setDescription(selectedHint || 'No hint available')
            .addFields(
                { name: t(guildId, 'hint_type'), value: hintType, inline: true },
                { name: t(guildId, 'main_hint'), value: lastGame.clue || t(guildId, 'no_hint'), inline: true },
                { name: t(guildId, 'reward'), value: lastGame.reward || t(guildId, 'no_reward'), inline: true },
                { name: t(guildId, 'game_id'), value: `\`${lastGame.id}\``, inline: true },
                { name: t(guildId, 'ends'), value: new Date(lastGame.end).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US'), inline: true },
                { name: t(guildId, 'total_hints'), value: t(guildId, 'hint_count', { count: getHardcodedHints(lastGame, lang).length }), inline: true }
            )
            .setColor(0x5865F2)
            .setTimestamp()
            .setFooter({ text: t(guildId, 'powered_by') });

        if (lastGame.imageUrl) {
            embed.setImage(lastGame.imageUrl);
        }

        await interaction.reply({ embeds: [embed], ephemeral: false });
        return;
    }

    // === /price ===
    if (commandName === 'price') {
        const embed = new EmbedBuilder()
            .setTitle(t(guildId, 'price_title'))
            .setDescription(t(guildId, 'price_desc'))
            .setColor(0xfbbf24)
            .setTimestamp()
            .setFooter({ text: t(guildId, 'powered_by') });

        PRICES.forEach(price => {
            embed.addFields({
                name: `${price.emoji} ${price.name}`,
                value: price.description,
                inline: true
            });
        });

        embed.addFields({
            name: t(guildId, 'how_to_win'),
            value: t(guildId, 'how_to_win_desc'),
            inline: false
        });

        await interaction.reply({ embeds: [embed] });
        return;
    }

    // === /status ===
    if (commandName === 'status') {
        const allActive = db.getAllActiveGames();
        const gamesInChannel = allActive.filter(g => g.channelId === interaction.channelId);
        const stats = db.getStats();
        
        const embed = new EmbedBuilder()
            .setTitle(t(guildId, 'status_title'))
            .addFields(
                { name: t(guildId, 'active_total'), value: `${allActive.length}`, inline: true },
                { name: t(guildId, 'active_channel'), value: `${gamesInChannel.length}`, inline: true },
                { name: t(guildId, 'completed_games'), value: `${stats.completedGames}`, inline: true },
                { name: t(guildId, 'winners_count'), value: `${stats.totalWinners}`, inline: true },
                { name: t(guildId, 'attempts_count'), value: `${stats.totalGuesses}`, inline: true },
                { name: t(guildId, 'servers_count'), value: `${client.guilds.cache.size}`, inline: true }
            )
            .setColor(0x5865F2)
            .setTimestamp()
            .setFooter({ text: t(guildId, 'powered_by') });

        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
    }

    // === /games ===
    if (commandName === 'games') {
        const gamesInChannel = db.getGamesInChannel(interaction.channelId);
        
        if (gamesInChannel.length === 0) {
            await interaction.reply({ content: t(guildId, 'no_games'), ephemeral: true });
            return;
        }

        const embed = new EmbedBuilder()
            .setTitle(t(guildId, 'games_title', { channel: interaction.channelId }))
            .setColor(0x5865F2)
            .setFooter({ text: t(guildId, 'powered_by') });

        const active = gamesInChannel.filter(g => isGameActive(g) && !g.completed);
        const completed = gamesInChannel.filter(g => g.completed);
        const inactive = gamesInChannel.filter(g => !g.active && !g.completed);

        if (active.length > 0) {
            embed.addFields({
                name: t(guildId, 'active_label', { count: active.length }),
                value: active.map(g => 
                    `${t(guildId, 'game_clue', { clue: g.clue || t(guildId, 'no_hint') })} - ${t(guildId, 'game_reward', { reward: g.reward || t(guildId, 'no_reward') })}\n${t(guildId, 'word_length_display', { length: g.secret.length })}\n${t(guildId, 'game_id_display', { id: g.id })}`
                ).join('\n\n') || t(guildId, 'none')
            });
        }

        if (completed.length > 0) {
            embed.addFields({
                name: t(guildId, 'completed_label', { count: completed.length }),
                value: completed.slice(0, 5).map(g => 
                    `${t(guildId, 'game_clue', { clue: g.clue || t(guildId, 'no_hint') })} - ${t(guildId, 'game_reward', { reward: g.reward || t(guildId, 'no_reward') })} (${t(guildId, 'finished')})\n${t(guildId, 'word_length_display', { length: g.secret.length })}\n${t(guildId, 'game_id_display', { id: g.id })}`
                ).join('\n') + (completed.length > 5 ? `\n${t(guildId, 'and_more', { count: completed.length - 5 })}` : '')
            });
        }

        if (inactive.length > 0) {
            embed.addFields({
                name: t(guildId, 'inactive_label', { count: inactive.length }),
                value: inactive.slice(0, 5).map(g => 
                    `${t(guildId, 'game_clue', { clue: g.clue || t(guildId, 'no_hint') })}\n${t(guildId, 'word_length_display', { length: g.secret.length })}\n${t(guildId, 'game_id_display', { id: g.id })}`
                ).join('\n') + (inactive.length > 5 ? `\n${t(guildId, 'and_more', { count: inactive.length - 5 })}` : '')
            });
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
    }

    // === /winners ===
    if (commandName === 'winners') {
        const gameId = options.getString('id');
        const winners = db.getWinners(gameId, 10);

        if (gameId && winners.length === 0) {
            await interaction.reply({ content: t(guildId, 'no_winners_game', { id: gameId }), ephemeral: true });
            return;
        }

        if (winners.length === 0) {
            await interaction.reply({ content: t(guildId, 'no_winners'), ephemeral: true });
            return;
        }

        const embed = new EmbedBuilder()
            .setTitle(t(guildId, 'winners_title'))
            .setDescription(winners.map(w => {
                return `**${w.playerName}** - 🎁 ${w.reward || '?'} - 📝 ${w.word}`;
            }).join('\n'))
            .setColor(0xfbbf24)
            .setFooter({ text: t(guildId, 'powered_by') });

        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
    }

    // === /language ===
    if (commandName === 'language') {
        if (!isAdmin) {
            await interaction.reply({ content: t(guildId, 'lang_only_admin'), ephemeral: true });
            return;
        }

        const chosenLang = options.getString('lang').toLowerCase();
        
        if (!LANGUAGES[chosenLang]) {
            const available = Object.keys(LANGUAGES).join('`, `');
            await interaction.reply({ 
                content: `${t(guildId, 'lang_invalid')}\n${t(guildId, 'lang_available')}\n\`${available}\``,
                ephemeral: true 
            });
            return;
        }

        setGuildLanguage(guildId, chosenLang);
        const langName = LANGUAGES[chosenLang];
        
        await interaction.reply({ 
            content: t(guildId, 'lang_set', { lang: langName }),
            ephemeral: false 
        });
        return;
    }

    // === /help ===
    if (commandName === 'help') {
        const embed = new EmbedBuilder()
            .setTitle(t(guildId, 'help_title'))
            .setDescription(t(guildId, 'help_desc'))
            .addFields(
                { name: t(guildId, 'admin_commands'), value: t(guildId, 'admin_list'), inline: false },
                { name: t(guildId, 'public_commands'), value: t(guildId, 'public_list'), inline: false },
                { name: t(guildId, 'how_to_play'), value: t(guildId, 'how_to_play_desc'), inline: false },
                { name: t(guildId, 'prefix_commands'), value: t(guildId, 'prefix_list'), inline: false }
            )
            .setColor(0x5865F2)
            .setFooter({ text: t(guildId, 'powered_by') });

        await interaction.reply({ embeds: [embed] });
        return;
    }
}

// ============================================================
//  COMMANDES AVEC PRÉFIXE (!help)
// ============================================================
async function handlePrefixCommand(message) {
    const args = message.content.slice(1).trim().split(/ +/);
    const command = args.shift().toLowerCase();
    const guildId = message.guildId;

    if (command === 'help') {
        const embed = new EmbedBuilder()
            .setTitle(t(guildId, 'help_title'))
            .setDescription(t(guildId, 'help_desc'))
            .addFields(
                { name: t(guildId, 'admin_commands'), value: t(guildId, 'admin_list'), inline: false },
                { name: t(guildId, 'public_commands'), value: t(guildId, 'public_list'), inline: false },
                { name: t(guildId, 'how_to_play'), value: t(guildId, 'how_to_play_desc'), inline: false },
                { name: t(guildId, 'prefix_commands'), value: t(guildId, 'prefix_list'), inline: false }
            )
            .setColor(0x5865F2)
            .setFooter({ text: t(guildId, 'powered_by') });

        await message.reply({ embeds: [embed] });
        return;
    }
}

// ============================================================
//  ENREGISTREMENT DES COMMANDES SLASH SUR DISCORD
// ============================================================
async function registerCommands() {
    try {
        if (!TOKEN || !CLIENT_ID) {
            console.warn('⚠️ Token ou CLIENT_ID manquant, impossible d\'enregistrer les commandes slash.');
            return;
        }
        const rest = new REST({ version: '10' }).setToken(TOKEN);
        await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
        console.log('✅ Commandes slash enregistrées avec succès sur Discord.');
    } catch (error) {
        console.error('❌ Erreur lors de l\'enregistrement des commandes slash :', error.message);
    }
}

// ============================================================
//  ÉVÉNEMENTS DU BOT DISCORD
// ============================================================
client.once('ready', async () => {
    console.log(`✅ Bot connecté avec succès en tant que ${client.user.tag}`);
    console.log(`📦 Discord.js v${version} | Node.js ${process.version}`);
    
    // Définition de la présence en streaming
    client.user.setPresence({
        activities: [{
            name: 'CHEST GAME - discord.gg/jXTr8ayCMq',
            type: ActivityType.Streaming,
            url: 'https://twitch.tv/jXTr8ayCMq'
        }],
        status: 'online'
    });
    
    console.log('🎮 Présence : CHEST GAME - discord.gg/jXTr8ayCMq (Streaming)');
    console.log(`🌐 Connecté à ${client.guilds.cache.size} serveur(s)`);
    console.log(`👑 Propriétaire(s) autorisé(s) : ${OWNER_IDS.join(', ')}`);
    console.log('🌐 Langue par défaut : English (en)');
    
    // Nettoyage des parties terminées
    const cleaned = db.cleanupCompletedGames();
    if (cleaned > 0) {
        console.log(`🧹 ${cleaned} partie(s) orpheline(s) nettoyée(s).`);
    }
    
    await registerCommands();
    console.log(`🌐 ${Object.keys(LANGUAGES).length} langues prêtes et opérationnelles !`);
});

// Écouteur des messages
client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;
    
    // Réponse au ping direct par mention
    if (message.mentions.has(client.user) && !message.mentions.everyone && !message.content.includes('@here') && !message.mentions.roles) {
        const guildId = message.guildId;
        const ping = client.ws.ping;
        const embed = new EmbedBuilder()
            .setDescription(t(guildId, 'bot_ping', { 
                ping: ping, 
                version: version, 
                node: process.version 
            }))
            .setColor(0x5865F2)
            .setTimestamp()
            .setFooter({ text: t(guildId, 'powered_by') });
        
        await message.reply({ embeds: [embed] });
        return;
    }
    
    // Commandes avec préfixe !
    if (message.content.startsWith('!')) {
        await handlePrefixCommand(message);
        return;
    }
    
    // Détection des devinettes dans le salon
    await checkMessage(message);
});

// Écouteur des interactions slash
client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    await handleSlashCommand(interaction);
});

// ============================================================
//  APPLICATION WEB EXPRESS & PANEL D'ADMINISTRATION
// ============================================================
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuration du moteur de template EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.set('trust proxy', 1);

// Dossier pour stocker la session persistante SQLite
const dbDir = process.env.DB_PATH ? path.dirname(process.env.DB_PATH) : __dirname;
const sessionStore = new SQLiteStore({
    db: 'sessions.sqlite',
    dir: dbDir,
    concurrentDB: true
});

// Configuration des sessions utilisateur persistantes (30 jours)
app.use(session({
    store: sessionStore,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 jours
        httpOnly: true,
        sameSite: 'lax',
        secure: 'auto'
    }
}));

// Middleware pour passer les messages flash et l'utilisateur à toutes les vues
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.isOwner = req.session.user ? isOwner(req.session.user.id) : false;
    res.locals.message = req.session.flashMessage || null;
    res.locals.messageType = req.session.flashType || 'info';
    delete req.session.flashMessage;
    delete req.session.flashType;
    next();
});

// ------------------------------------------------------------
//  MIDDLEWARE DU MODE "RELEASE SOON" (LANCEMENT / MAINTENANCE)
// ------------------------------------------------------------
app.use((req, res, next) => {
    // Si le mode Release Soon n'est pas activé, continuer normalement
    if (!db.isReleaseSoonMode()) {
        return next();
    }

    const path = req.path;

    // Routes toujours autorisées :
    // 1. Panel Admin & actions admin
    if (path.startsWith('/admin')) {
        return next();
    }

    // 2. Authentification Discord (Login, Callback, Logout)
    if (path.startsWith('/auth') || path === '/logout') {
        return next();
    }

    // 3. Liens d'invitation et d'installation personnalisée Discord
    if (path === '/invite' || path === '/install') {
        return next();
    }

    // 4. Pages légales indispensables pour la certification Discord
    if (path === '/terms' || path === '/privacy') {
        return next();
    }

    // Pour toutes les autres pages (y compris '/' et '/dashboard') : afficher la page RELEASE SOON
    const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&permissions=8&scope=bot%20applications.commands`;
    return res.render('release-soon', {
        inviteUrl,
        user: req.session.user || null,
        isOwner: req.session.user ? isOwner(req.session.user.id) : false
    });
});

// ------------------------------------------------------------
//  ROUTES PUBLIQUES ET LÉGALES (CERTIFICATION DISCORD)
// ------------------------------------------------------------
app.get('/', (req, res) => {
    const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&permissions=8&scope=bot%20applications.commands`;
    res.render('index', { inviteUrl });
});

// Redirections d'installation personnalisée (Custom Install URL pour certification Discord)
app.get('/invite', (req, res) => {
    const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&permissions=8&scope=bot%20applications.commands`;
    res.redirect(inviteUrl);
});

app.get('/install', (req, res) => {
    const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&permissions=8&scope=bot%20applications.commands`;
    res.redirect(inviteUrl);
});

app.get('/terms', (req, res) => {
    res.render('terms');
});

app.get('/privacy', (req, res) => {
    res.render('privacy');
});

// ------------------------------------------------------------
//  AUTHENTIFICATION DISCORD OAUTH2
// ------------------------------------------------------------
app.get('/auth/login', (req, res) => {
    const oauthUrl = `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=identify%20guilds`;
    res.redirect(oauthUrl);
});

app.get('/auth/callback', async (req, res) => {
    const code = req.query.code;
    if (!code) {
        return res.redirect('/?error=no_code');
    }

    try {
        // 1. Échange du code d'autorisation contre un token d'accès
        const tokenResponse = await fetch('https://discord.com/api/v10/oauth2/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: CLIENT_ID,
                client_secret: CLIENT_SECRET,
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: REDIRECT_URI
            })
        });

        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.access_token) {
            console.error('Erreur token OAuth2 Discord :', tokenData);
            return res.redirect('/?error=token_failed');
        }

        // 2. Récupération des informations de l'utilisateur (@me)
        const userResponse = await fetch('https://discord.com/api/v10/users/@me', {
            headers: { Authorization: `Bearer ${tokenData.access_token}` }
        });
        const userData = await userResponse.json();

        // 3. Récupération des serveurs de l'utilisateur (@me/guilds)
        const guildsResponse = await fetch('https://discord.com/api/v10/users/@me/guilds', {
            headers: { Authorization: `Bearer ${tokenData.access_token}` }
        });
        const guildsData = await guildsResponse.json();

        // Sauvegarde de l'utilisateur dans la session
        req.session.user = {
            id: userData.id,
            username: userData.username,
            avatar: userData.avatar,
            discriminator: userData.discriminator,
            guilds: Array.isArray(guildsData) ? guildsData : []
        };

        if (db.isReleaseSoonMode() && isOwner(userData.id)) {
            return res.redirect('/admin');
        }

        res.redirect('/dashboard');
    } catch (err) {
        console.error('Erreur lors du callback OAuth2 :', err);
        res.redirect('/?error=oauth_error');
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

// ------------------------------------------------------------
//  DASHBOARD UTILISATEUR (GESTION & ACTIVATION DE SERVEURS)
// ------------------------------------------------------------
app.get('/dashboard', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const user = req.session.user;
    const userAvatar = user.avatar 
        ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
        : 'https://cdn.discordapp.com/embed/avatars/0.png';

    // Filtrer les serveurs où l'utilisateur est Administrateur (permission 0x8 ou Manage Server 0x20)
    const adminGuilds = (user.guilds || []).filter(g => {
        try {
            const perms = BigInt(g.permissions);
            const isAdmin = (perms & 0x8n) === 0x8n;
            const isManager = (perms & 0x20n) === 0x20n;
            return isAdmin || isManager;
        } catch (e) {
            return false;
        }
    }).map(g => {
        const botPresent = client.guilds.cache.has(g.id);
        const isActivated = db.isGuildActivated(g.id);
        const activationInfo = db.getGuildActivation(g.id);
        return {
            id: g.id,
            name: g.name,
            icon: g.icon,
            botPresent,
            activated: isActivated,
            activationInfo
        };
    });

    res.render('dashboard', {
        user,
        userAvatar,
        guilds: adminGuilds,
        clientId: CLIENT_ID
    });
});

// Route d'activation de serveur par le client
app.post('/activate', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const { guildId, key } = req.body;
    if (!guildId || !key) {
        req.session.flashMessage = 'Veuillez fournir un ID de serveur et une clé de licence.';
        req.session.flashType = 'error';
        return res.redirect('/dashboard');
    }

    // Sécurité : vérifier que l'utilisateur connecté est bien administrateur de ce serveur
    const userGuild = (req.session.user.guilds || []).find(g => g.id === guildId);
    if (!userGuild) {
        req.session.flashMessage = 'Vous n\'avez pas les droits nécessaires sur ce serveur.';
        req.session.flashType = 'error';
        return res.redirect('/dashboard');
    }

    const result = db.activateGuild(guildId, key);
    req.session.flashMessage = result.message;
    req.session.flashType = result.success ? 'success' : 'error';

    res.redirect('/dashboard');
});

// ------------------------------------------------------------
//  PANEL ADMIN (PROTÉGÉ PAR OWNER_ID)
// ------------------------------------------------------------
function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }
    if (!isOwner(req.session.user.id)) {
        return res.status(403).send('Accès refusé. Seul le propriétaire du bot peut accéder à ce panel.');
    }
    next();
}

app.get('/admin', requireAdmin, (req, res) => {
    const stats = db.getStats();
    const licenses = db.getAllLicenses();
    const isReleaseSoon = db.isReleaseSoonMode();

    const rawActiveGames = typeof db.getAdminGames === 'function' ? db.getAdminGames() : [];
    const now = new Date();
    // Ne garder QUE les parties réellement en cours (non terminées et non expirées)
    const activeGames = rawActiveGames
        .filter(game => new Date(game.end).getTime() > now.getTime())
        .map(game => {
            const guild = client.guilds.cache.get(game.guildId);
            const channel = client.channels.cache.get(game.channelId);

            const endDate = new Date(game.end);
            const msRemaining = endDate.getTime() - now.getTime();
            const mins = Math.floor(msRemaining / (1000 * 60));
            const secs = Math.floor((msRemaining % (1000 * 60)) / 1000);
            let timeRemainingStr = '';

            if (mins >= 60) {
                const hours = Math.floor(mins / 60);
                timeRemainingStr = `${hours}h ${mins % 60}m restant`;
            } else {
                timeRemainingStr = `${mins}m ${secs}s restant`;
            }

            return {
                ...game,
                guildName: guild ? guild.name : `Serveur (${game.guildId})`,
                guildIcon: guild && typeof guild.iconURL === 'function' ? guild.iconURL() : null,
                channelName: channel ? channel.name : `${game.channelId}`,
                timeRemainingStr,
                isExpired: false
            };
        });

    // Liste des serveurs et salons textuels où le bot est connecté pour l'envoi de messages
    const botGuilds = client.guilds.cache.map(g => ({
        id: g.id,
        name: g.name,
        icon: typeof g.iconURL === 'function' ? g.iconURL() : null,
        channels: Array.from(g.channels.cache.values())
            .filter(c => c && typeof c.isTextBased === 'function' && c.isTextBased())
            .map(c => ({ id: c.id, name: c.name }))
            .sort((a, b) => a.name.localeCompare(b.name))
    })).sort((a, b) => a.name.localeCompare(b.name));

    res.render('admin', {
        stats,
        licenses,
        isReleaseSoon,
        activeGames,
        botGuilds
    });
});

// Envoi d'un message / annonce par le bot dans un salon et serveur spécifique
app.post('/admin/send-message', requireAdmin, async (req, res) => {
    try {
        const { 
            channelId, 
            manualChannelId, 
            messageType, 
            content, 
            title, 
            description, 
            color, 
            imageUrl, 
            thumbnailUrl, 
            footer,
            mention 
        } = req.body;

        const targetChannelId = (manualChannelId || channelId || '').trim();

        if (!targetChannelId) {
            req.session.flashMessage = 'Veuillez sélectionner un salon ou renseigner un ID de salon Discord.';
            req.session.flashType = 'error';
            return res.redirect('/admin');
        }

        let channel = client.channels.cache.get(targetChannelId);
        if (!channel) {
            try {
                channel = await client.channels.fetch(targetChannelId);
            } catch (fetchErr) {
                // Le bot n'a peut-être pas accès au salon
            }
        }

        if (!channel || typeof channel.send !== 'function') {
            req.session.flashMessage = `Salon introuvable (${targetChannelId}) ou le bot n'a pas la permission d'y envoyer des messages.`;
            req.session.flashType = 'error';
            return res.redirect('/admin');
        }

        let mentionPrefix = '';
        if (mention === 'everyone') mentionPrefix = '@everyone\n';
        else if (mention === 'here') mentionPrefix = '@here\n';

        if (messageType === 'embed') {
            const embedText = (description || content || '').trim();
            if (!embedText && !title) {
                req.session.flashMessage = 'Veuillez saisir au moins un titre ou une description pour l\'embed.';
                req.session.flashType = 'error';
                return res.redirect('/admin');
            }

            const embed = new EmbedBuilder();
            if (title && title.trim()) embed.setTitle(title.trim());
            if (embedText) embed.setDescription(embedText);
            
            let embedColor = 0x5865F2;
            if (color) {
                const cleanColor = color.replace('#', '');
                const parsed = parseInt(cleanColor, 16);
                if (!isNaN(parsed)) embedColor = parsed;
            }
            embed.setColor(embedColor);

            if (imageUrl && imageUrl.trim().startsWith('http')) {
                embed.setImage(imageUrl.trim());
            }
            if (thumbnailUrl && thumbnailUrl.trim().startsWith('http')) {
                embed.setThumbnail(thumbnailUrl.trim());
            }
            if (footer && footer.trim()) {
                embed.setFooter({ text: footer.trim() });
            }
            embed.setTimestamp();

            await channel.send({
                content: mentionPrefix ? mentionPrefix : undefined,
                embeds: [embed]
            });
        } else {
            const textContent = (content || description || '').trim();
            if (!textContent) {
                req.session.flashMessage = 'Veuillez renseigner le contenu du message texte.';
                req.session.flashType = 'error';
                return res.redirect('/admin');
            }

            await channel.send({
                content: mentionPrefix ? `${mentionPrefix}${textContent}` : textContent
            });
        }

        const serverName = channel.guild ? channel.guild.name : 'Serveur';
        req.session.flashMessage = `Message envoyé avec succès dans #${channel.name || targetChannelId} sur ${serverName} !`;
        req.session.flashType = 'success';
    } catch (err) {
        console.error('Erreur lors de l\'envoi du message admin :', err);
        req.session.flashMessage = `Erreur lors de l'envoi du message : ${err.message}`;
        req.session.flashType = 'error';
    }

    res.redirect('/admin');
});

// Arrêt forcé d'une partie en cours depuis le panel admin
app.post('/admin/end-game', requireAdmin, (req, res) => {
    const { gameId } = req.body;
    if (gameId) {
        db.completeGame(gameId);
        req.session.flashMessage = `Partie (${gameId}) arrêtée manuellement avec succès.`;
        req.session.flashType = 'success';
    }
    res.redirect('/admin');
});

// Suppression d'une clé de licence et révocation des serveurs associés
app.post('/admin/delete-license', requireAdmin, (req, res) => {
    const { key } = req.body;
    if (!key) {
        req.session.flashMessage = 'Clé invalide.';
        req.session.flashType = 'error';
        return res.redirect('/admin');
    }

    const success = db.deleteLicense(key);
    if (success) {
        req.session.flashMessage = `Clé ${key} supprimée définitivement (serveurs associés révoqués).`;
        req.session.flashType = 'success';
    } else {
        req.session.flashMessage = `Impossible de supprimer la clé ${key}.`;
        req.session.flashType = 'error';
    }

    res.redirect('/admin');
});

// Basculement du mode "Release Soon" (activable depuis le panel admin)
app.post('/admin/toggle-release-soon', requireAdmin, (req, res) => {
    const current = db.isReleaseSoonMode();
    const newState = !current;
    db.setReleaseSoonMode(newState);

    req.session.flashMessage = newState
        ? 'Mode "Release Soon" ACTIVÉ avec succès ! Toutes les pages publiques affichent désormais la page de lancement (les logins Discord et invitations bot restent fonctionnels).'
        : 'Mode "Release Soon" DÉSACTIVÉ avec succès ! Le site et le dashboard sont de nouveau 100% accessibles au public.';
    req.session.flashType = 'success';

    res.redirect('/admin');
});

// Génération d'une nouvelle clé de licence par l'administrateur
app.post('/admin/generate-key', requireAdmin, (req, res) => {
    const { maxServers, durationDays } = req.body;
    const servers = parseInt(maxServers, 10) || 1;
    const days = parseInt(durationDays, 10) || 30;

    const newLicense = db.generateLicense(servers, days);
    req.session.flashMessage = `Clé générée avec succès : ${newLicense.key} (${servers} serveur(s), ${days > 0 ? days + ' jours' : 'à vie'})`;
    req.session.flashType = 'success';

    res.redirect('/admin');
});

// ⚠️ NOUVEAU : Activation directe d'un serveur par ID sans passer par le dashboard client
app.post('/admin/activate-server', requireAdmin, (req, res) => {
    const { guildId, key } = req.body;
    if (!guildId) {
        req.session.flashMessage = 'Veuillez saisir un ID de serveur Discord valide.';
        req.session.flashType = 'error';
        return res.redirect('/admin');
    }

    let licenseKey = (key || '').trim().toUpperCase();

    // Si aucune clé n'est fournie, en générer une automatiquement à vie pour 1 serveur
    if (!licenseKey) {
        const autoLic = db.generateLicense(1, 0);
        licenseKey = autoLic.key;
    }

    const result = db.activateGuild(guildId.trim(), licenseKey);
    req.session.flashMessage = `Activation manuelle (${guildId.trim()}) : ${result.message} (Clé: ${licenseKey})`;
    req.session.flashType = result.success ? 'success' : 'error';

    res.redirect('/admin');
});

// ============================================================
//  LANCEMENT DU SERVEUR WEB & CONNEXION DU BOT DISCORD
// ============================================================
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌐 Panel Web CHEST GAME démarré sur le port ${PORT}`);
    console.log(`🔗 URL du Panel : ${BASE_URL}`);
    console.log(`🔗 Dashboard : ${BASE_URL}/dashboard`);
    console.log(`🔗 CGU : ${BASE_URL}/terms`);
    console.log(`🔗 Confidentialité : ${BASE_URL}/privacy`);
});

if (TOKEN) {
    client.login(TOKEN).catch(error => {
        console.error('❌ Erreur de connexion du bot Discord :', error.message);
    });
} else {
    console.warn('⚠️ Aucun DISCORD_TOKEN défini dans l\'environnement (.env).');
}
