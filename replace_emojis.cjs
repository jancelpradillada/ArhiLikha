const fs = require('fs');
const path = require('path');
const emojiRegex = require('emoji-regex');

// comprehensive emoji to lucide icon mapping based on the previous scan
const emojiMap = {
  '📦': 'Package',
  '👤': 'User',
  '📁': 'Folder',
  '📱': 'Smartphone',
  '💻': 'Laptop',
  '🔄': 'RefreshCw',
  '💳': 'CreditCard',
  '🗂️': 'Folders', // wait, FolderOpen or Folders doesn't exist, we'll use FolderOpen
  '🛍️': 'ShoppingBag',
  '🌐': 'Globe',
  '💬': 'MessageCircle',
  '🎯': 'Target',
  '🛒': 'ShoppingCart',
  '📝': 'FileText',
  '📊': 'BarChart',
  '👥': 'Users',
  '⚙️': 'Settings',
  '🎨': 'Palette',
  '🎴': 'CreditCard', // ID Card
  '💰': 'Banknote',
  '🔥': 'Flame',
  '📲': 'SmartphoneNfc', // Actually, Smartphone
  '⚡': 'Zap',
  '🔐': 'Lock',
  '✅': 'CheckCircle',
  '❌': 'XCircle',
  '🟢': 'Circle', // Filled circle, maybe CheckCircle
  '⚠️': 'AlertTriangle',
  '🟣': 'Circle',
  '🏢': 'Building',
  '📶': 'Wifi',
  '🔵': 'Circle',
  '👁️': 'Eye',
  '💾': 'Save',
  '🤝': 'Handshake',
  '📋': 'Clipboard',
  '✨': 'Sparkles',
  '🗑️': 'Trash2',
  '🌑': 'Moon',
  '☀️': 'Sun',
  '🌈': 'Rainbow', // doesn't exist maybe Palmtree or something, let's use Palette
  '✒️': 'PenTool',
  '🦸': 'User',
  '📐': 'Ruler',
  '🎁': 'Gift',
  '🌍': 'Globe2', // Globe
  '💚': 'Heart',
  '💙': 'Heart',
  '🏦': 'Landmark',
  '🚀': 'Rocket',
  '👋': 'Hand', // Hand
  '🎉': 'PartyPopper',
  '🧩': 'Puzzle',
  '🔒': 'Lock',
  '✉️': 'Mail',
  '📞': 'Phone',
  '🔍': 'Search',
  '📍': 'MapPin',
  '🖨️': 'Printer',
  '💡': 'Lightbulb',
  '🏛️': 'Landmark',
  '💼': 'Briefcase',
  '🎓': 'GraduationCap',
  '🏆': 'Trophy',
  '🕐': 'Clock',
  '✏️': 'Pencil',
  '📷': 'Camera',
  '📄': 'File',
  '💜': 'Heart',
  '🚧': 'Construction', // doesn't exist, use Hammer
  '🕒': 'Clock',
  '🔗': 'Link',
  '🐦': 'Twitter',
  '📸': 'Camera',
  '📘': 'Facebook',
  '🐙': 'Github',
  '▶️': 'Youtube',
  '🎵': 'Music',
  '📧': 'Mail',
  '🌙': 'Moon',
  '🗓️': 'Calendar',
  '🌱': 'Sprout',
  '🆓': 'Unlock', // Unlock or CheckCircle
  '⬇️': 'Download',
  '🏪': 'Store'
};

const mapReplacements = {
  '🗂️': 'FolderOpen',
  '🌈': 'Palette',
  '🌍': 'Globe',
  '🚧': 'Hammer',
  '🆓': 'Unlock',
  '🐦': 'Twitter',
  '📘': 'Facebook',
  '🐙': 'Github',
  '▶️': 'Youtube'
};

for (const [emoji, icon] of Object.entries(mapReplacements)) {
    emojiMap[emoji] = icon;
}

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      walkDir(dirPath, callback);
    } else {
      callback(path.join(dir, f));
    }
  });
}

const regex = emojiRegex();

let modifiedFiles = 0;

walkDir('resources/js', function(filePath) {
  if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  const usedIcons = new Set();
  
  // First, find all emojis that we can replace
  let match;
  regex.lastIndex = 0; // reset
  
  const replacements = [];
  while ((match = regex.exec(content)) !== null) {
      const emoji = match[0];
      // skip generic things like 0️⃣ or tm
      if (emoji.length < 2 && emoji !== '©' && emoji !== '®' && !emoji.match(/[\u{1F300}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}]/gu)) continue;
      
      const icon = emojiMap[emoji] || 'Star'; // Default to star if unknown
      usedIcons.add(icon);
      
      replacements.push({
          index: match.index,
          length: match[0].length,
          icon: icon
      });
  }
  
  if (usedIcons.size > 0) {
      // Apply replacements from back to front to not mess up indices
      replacements.reverse().forEach(r => {
          content = content.substring(0, r.index) + `<${r.icon} className="inline-block w-5 h-5 mr-1 align-text-bottom" />` + content.substring(r.index + r.length);
      });
      
      // Inject import
      const iconsArray = Array.from(usedIcons).join(', ');
      
      // Find the last import statement
      const lines = content.split('\n');
      let lastImportIndex = -1;
      for (let i = 0; i < lines.length; i++) {
          if (lines[i].trim().startsWith('import ')) {
              lastImportIndex = i;
          }
      }
      
      if (lastImportIndex !== -1) {
          lines.splice(lastImportIndex + 1, 0, `import { ${iconsArray} } from 'lucide-react';`);
      } else {
          lines.unshift(`import { ${iconsArray} } from 'lucide-react';`);
      }
      
      fs.writeFileSync(filePath, lines.join('\n'));
      modifiedFiles++;
  }
});

console.log(`Modified ${modifiedFiles} files.`);
