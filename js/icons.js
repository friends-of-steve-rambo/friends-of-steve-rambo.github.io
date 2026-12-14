// Pixel icons shared by the desktop, Start menu, window chrome and game pages.
(function () {
    'use strict';

    var svgNamespace = 'http://www.w3.org/2000/svg';

    window.createWin95Icon = function (kind, className, shortcut) {
        var svg = document.createElementNS(svgNamespace, 'svg');

        function shape(tag, attributes) {
            var element = document.createElementNS(svgNamespace, tag);

            Object.keys(attributes).forEach(function (name) {
                element.setAttribute(name, attributes[name]);
            });
            svg.appendChild(element);
        }

        function appWindow() {
            shape('rect', { x: 7, y: 4, width: 22, height: 18, fill: '#0a0a0a' });
            shape('rect', { x: 6, y: 3, width: 22, height: 18, fill: '#c0c0c0', stroke: '#ffffff' });
            shape('rect', { x: 8, y: 5, width: 18, height: 3, fill: '#000080' });
            shape('rect', { x: 21, y: 5, width: 4, height: 2, fill: '#c0c0c0' });
        }

        svg.setAttribute('viewBox', '0 0 32 32');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        if (className) {
            svg.setAttribute('class', className);
        }

        if (kind === 'home') {
            shape('rect', { x: 7, y: 4, width: 22, height: 18, fill: '#0a0a0a' });
            shape('rect', { x: 6, y: 3, width: 22, height: 18, fill: '#c0c0c0', stroke: '#ffffff' });
            shape('rect', { x: 8, y: 5, width: 18, height: 13, fill: '#000080', stroke: '#0a0a0a' });
            shape('rect', { x: 10, y: 7, width: 6, height: 4, fill: '#ff0000' });
            shape('rect', { x: 17, y: 7, width: 6, height: 4, fill: '#00a000' });
            shape('rect', { x: 10, y: 12, width: 6, height: 4, fill: '#0000ff' });
            shape('rect', { x: 17, y: 12, width: 6, height: 4, fill: '#ffff00' });
            shape('rect', { x: 15, y: 21, width: 4, height: 4, fill: '#808080' });
            shape('rect', { x: 11, y: 25, width: 12, height: 2, fill: '#dfdfdf', stroke: '#0a0a0a' });
        } else if (kind === 'zomboid') {
            appWindow();
            shape('rect', { x: 8, y: 9, width: 18, height: 10, fill: '#263b20', stroke: '#808080' });
            shape('path', { d: 'M13 11h8v2h2v5h-3v1h-2v-1h-2v1h-2v-2h-3v-4h2z', fill: '#86a85b' });
            shape('rect', { x: 14, y: 13, width: 2, height: 2, fill: '#0a0a0a' });
            shape('rect', { x: 19, y: 13, width: 2, height: 2, fill: '#0a0a0a' });
            shape('rect', { x: 16, y: 16, width: 3, height: 1, fill: '#d8d8a8' });
        } else if (kind === 'naperdel2027') {
            appWindow();
            shape('rect', { x: 8, y: 9, width: 18, height: 10, fill: '#d7efff', stroke: '#808080' });
            shape('path', { d: 'M17 10v8m-4-4h8m-7-3 6 6m0-6-6 6', stroke: '#1672a5', 'stroke-width': 2 });
            shape('rect', { x: 16, y: 9, width: 2, height: 2, fill: '#ffffff' });
        } else if (kind === 'game') {
            appWindow();
            shape('rect', { x: 8, y: 9, width: 18, height: 10, fill: '#ffffff', stroke: '#808080' });
            shape('path', { d: 'M11 14h3v-2h2v2h2v3h-2v2h-3v-2h-2z', fill: '#c0c0c0', stroke: '#0a0a0a' });
            shape('rect', { x: 21, y: 12, width: 2, height: 2, fill: '#c00000' });
            shape('rect', { x: 23, y: 15, width: 2, height: 2, fill: '#000080' });
        } else if (kind === 'guide' || kind === 'rules') {
            appWindow();
            shape('rect', { x: 12, y: 9, width: 11, height: 9, fill: '#ffffff', stroke: '#0a0a0a' });
            shape('path', { d: 'M20 9v3h3', fill: '#c0c0c0', stroke: '#808080' });
            shape('path', { d: 'M14 14h7m-7 2h6', stroke: kind === 'guide' ? '#000080' : '#008000' });
        } else if (kind === 'contacts') {
            appWindow();
            shape('rect', { x: 10, y: 10, width: 14, height: 8, fill: '#ffffff', stroke: '#0a0a0a' });
            shape('path', { d: 'M11 11l6 5 6-5', fill: 'none', stroke: '#000080', 'stroke-width': 2 });
        } else {
            appWindow();
            shape('rect', { x: 8, y: 9, width: 18, height: 10, fill: '#ffff00', stroke: '#0a0a0a' });
            shape('path', { d: 'M17 10v5m0 2v1', stroke: '#0a0a0a', 'stroke-width': 2 });
        }

        if (shortcut) {
            shape('rect', { x: 1, y: 22, width: 9, height: 8, fill: '#ffffff', stroke: '#0a0a0a' });
            shape('path', { d: 'M2 28l6-6m-4 0h4v4', fill: 'none', stroke: '#000080' });
        }

        return svg;
    };
})();
