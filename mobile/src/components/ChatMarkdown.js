import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FONTS } from '../theme.js';

// Minimal markdown renderer for the AI host's chat replies. Claude formats
// answers with **bold**, *italic*, `code`, and "-"/"1." lists, so render that
// subset (a full markdown engine would be overkill here) styled to the bubble.

// Split a line into styled inline spans on **bold**, *italic*, and `code`.
function renderInline(text, baseStyle, color) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*|_[^_\n]+_)/g).filter(Boolean);
  return parts.map((part, i) => {
    let m;
    if ((m = part.match(/^\*\*([\s\S]+)\*\*$/))) {
      return <Text key={i} style={[baseStyle, { color, fontFamily: FONTS.bodyBold }]}>{m[1]}</Text>;
    }
    if ((m = part.match(/^`([\s\S]+)`$/))) {
      return <Text key={i} style={[baseStyle, styles.code, { color }]}>{m[1]}</Text>;
    }
    if ((m = part.match(/^[*_]([\s\S]+)[*_]$/))) {
      return <Text key={i} style={[baseStyle, { color, fontStyle: 'italic' }]}>{m[1]}</Text>;
    }
    return <Text key={i} style={[baseStyle, { color }]}>{part}</Text>;
  });
}

export default function ChatMarkdown({ text, color, style }) {
  const lines = String(text).replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let list = null;
  const flushList = () => { if (list) { blocks.push({ type: 'list', items: list }); list = null; } };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const numbered = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    const heading = line.match(/^\s*#{1,6}\s+(.*)$/);
    if (bullet) { (list ||= []).push({ marker: '•', text: bullet[1] }); continue; }
    if (numbered) { (list ||= []).push({ marker: `${numbered[1]}.`, text: numbered[2] }); continue; }
    flushList();
    if (heading) { blocks.push({ type: 'heading', text: heading[1] }); continue; }
    if (line.trim() === '') { blocks.push({ type: 'space' }); continue; }
    blocks.push({ type: 'p', text: line });
  }
  flushList();

  // A plain one-paragraph reply renders as a single Text so the bubble hugs the
  // text; only structured replies use the block layout (which fills the bubble).
  if (blocks.length === 1 && blocks[0].type === 'p') {
    return <Text style={[style, { color }]}>{renderInline(blocks[0].text, style, color)}</Text>;
  }

  return (
    <View>
      {blocks.map((b, i) => {
        if (b.type === 'space') return <View key={i} style={styles.space} />;
        if (b.type === 'heading') {
          return <Text key={i} style={[style, styles.heading, { color }]}>{b.text}</Text>;
        }
        if (b.type === 'list') {
          return (
            <View key={i} style={styles.list}>
              {b.items.map((it, j) => (
                <View key={j} style={styles.listRow}>
                  <Text style={[style, styles.marker, { color }]}>{it.marker}</Text>
                  <Text style={[style, styles.listText, { color }]}>{renderInline(it.text, style, color)}</Text>
                </View>
              ))}
            </View>
          );
        }
        return (
          <Text key={i} style={[style, { color }]}>{renderInline(b.text, style, color)}</Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  space: { height: 7 },
  heading: { fontFamily: FONTS.bodyXBold, marginTop: 2, marginBottom: 1 },
  list: { marginTop: 2, gap: 3 },
  listRow: { flexDirection: 'row', alignItems: 'flex-start' },
  marker: { minWidth: 16, fontFamily: FONTS.bodyBold },
  listText: { flex: 1 },
  code: { fontFamily: 'monospace', fontSize: 13 },
});
