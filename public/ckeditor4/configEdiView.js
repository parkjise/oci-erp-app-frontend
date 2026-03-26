/**
 * @license Copyright (c) 2003-2019, CKSource - Frederico Knabben. All rights reserved.
 * For licensing, see https://ckeditor.com/legal/ckeditor-oss-license
 */

CKEDITOR.editorConfig = function( config ) {
  config.toolbar = [
    //{ name: 'document', items: [ 'Print' ] },
    //{ name: 'tools', items: [ 'Maximize' ] }
    ];
  config.readOnly = true;
  config.customConfig = '';
  config.font_names = '맑은 고딕/Malgun Gothic;굴림/Gulim;돋움/Dotum;바탕/Batang;궁서/Gungsuh;';
  config.height = 600;
  config.contentsCss = [ '/static/ckeditor4.11.4/contents.css?ver=2020122100', '/static/ckeditor4.11.4/contents-custom.css?ver=201921'];
  config.bodyClass = 'document-editor';
  config.format_tags = 'p;h1;h2;h3;pre';
  config.removeDialogTabs = 'image:advanced;link:advanced';
  config.allowedContent = true;      
  config.forceSimpleAmpersand = true;
  config.startupShowBorders = false;
  config.extraPlugins = 'print';
  config.stylesSet = [
      /* Inline Styles */
      { name: 'Marker', element: 'span', attributes: { 'class': 'marker' } },
      { name: 'Cited Work', element: 'cite' },
      { name: 'Inline Quotation', element: 'q' },
      /* Object Styles */
      {
          name: 'Special Container',
          element: 'div',
          styles: {
              padding: '5px 10px',
              background: '#eee',
              border: '1px solid #ccc'
          }
      },
      {
          name: 'Compact table',
          element: 'table',
          attributes: {
              cellpadding: '5',
              cellspacing: '0',
              border: '1',
              bordercolor: '#ccc'
          },
          styles: {
              'border-collapse': 'collapse'
          }
      },
      { name: 'Borderless Table', element: 'table', styles: { 'border-style': 'hidden', 'background-color': '#E6E6FA' } },
      { name: 'Square Bulleted List', element: 'ul', styles: { 'list-style-type': 'square' } }
  ]
  
};
