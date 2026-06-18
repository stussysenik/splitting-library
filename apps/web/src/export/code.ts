import type { SplitNode, PanelElement } from 'core';

const renderElements = (elements: PanelElement[] = []) => {
  return elements.map(el => {
    const style = `position: absolute; left: ${el.pos.x}%; top: ${el.pos.y}%; width: ${el.size.w}px; height: ${el.size.h}px;`;
    let content = '';
    if (el.kind === 'text') content = el.text || '';
    if (el.kind === 'button') content = `<button style="width:100%; height:100%;">${el.text || 'Button'}</button>`;
    if (el.kind === 'input') content = `<input type="text" placeholder="${el.text || ''}" style="width:100%; height:100%; box-sizing:border-box;">`;
    if (el.kind === 'box') content = `<div style="width:100%; height:100%; border: 1px dashed #ccc;"></div>`;
    if (el.kind === 'divider') content = `<hr style="width:100%;">`;
    
    return `<div class="element ${el.kind}" style="${style}">${content}</div>`;
  }).join('\n      ');
};

const renderNode = (node: SplitNode): string => {
  if (node.type === 'panel') {
    return `<div class="panel" id="${node.id}">
      ${renderElements(node.content)}
    </div>`;
  }

  const isHoriz = node.direction === 'horizontal';
  const firstRatio = (node.ratio * 100).toFixed(2) + '%';
  const secondRatio = ((1 - node.ratio) * 100).toFixed(2) + '%';

  return `<div class="split ${node.direction}" style="display: flex; flex-direction: ${isHoriz ? 'row' : 'column'}; width: 100%; height: 100%;">
    <div class="first" style="flex: 0 0 ${firstRatio}; overflow: hidden; position: relative;">
      ${renderNode(node.first)}
    </div>
    <div class="second" style="flex: 1 1 ${secondRatio}; overflow: hidden; position: relative;">
      ${renderNode(node.second)}
    </div>
  </div>`;
};

export const exportCode = (tree: SplitNode): string => {
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Splitting Export</title>
  <style>
    html, body, #root { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; font-family: system-ui, sans-serif; }
    .panel { width: 100%; height: 100%; border: 1px solid #eee; box-sizing: border-box; background: #fff; position: relative; }
    .element { pointer-events: none; }
    .element.text { font-size: 14px; font-weight: 500; }
  </style>
</head>
<body>
  <div id="root">
    ${renderNode(tree)}
  </div>
</body>
</html>`;
  return html;
};
