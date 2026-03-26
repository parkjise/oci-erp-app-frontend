/**
 * @license Copyright (c) 2003-2019, CKSource - Frederico Knabben. All rights reserved.
 * For licensing, see https://ckeditor.com/legal/ckeditor-oss-license
 */

CKEDITOR.editorConfig = function( config ) {
	// Define changes to default configuration here. For example:
	// config.language = 'fr';
	// config.uiColor = '#AADC6E';
	config.toolbar = [
	    { name: 'document', items: [ 'Source'] },
	    { name: 'clipboard', items: [ 'Undo', 'Redo' ] },
	    { name: 'styles', items: [ 'Format', 'Font', 'FontSize','lineheight' ] },
	    { name: 'basicstyles', items: [ 'Bold', 'Italic', 'Underline', 'Strike', 'RemoveFormat', 'CopyFormatting' ] },
	    { name: 'colors', items: [ 'TextColor', 'BGColor' ] },
	    { name: 'align', items: [ 'JustifyLeft', 'JustifyCenter', 'JustifyRight', 'JustifyBlock' ] },
	    { name: 'links', items: [ 'Link', 'Unlink' ] },
	    { name: 'paragraph', items: [ 'NumberedList', 'BulletedList', '-', 'Outdent', 'Indent', '-', 'Blockquote' ] },
	    { name: 'insert', items: [ 'Image', 'Table','SpecialChar' ] },
	    { name: 'tools', items: [ 'Print','Maximize' ] },
	    { name: 'editing', items: [ 'Scayt' ] }
	    ];
	
	  config.defaultLanguage = 'ko';
	  config.language = 'ko'; // 언어타입
	  //config.customConfig = '';
	  config.font_names = '나눔명조/NanumMyeongjo;맑은 고딕/Malgun Gothic;굴림/Gulim;돋움/Dotum;바탕/Batang;궁서/Gungsuh;';
	  config.font_defaultLabel = '맑은 고딕'; // 기본 폰트 지정
	  config.fontSize_defaultLabel = '12px'; // 기본 폰트 크기 지정
	  config.fontSize_sizes = '12px;14px;16px'; // 폰트 크기
	  config.line_height="1em;1.1em;1.2em;1.3em;1.4em;1.5em";
	  
	  config.allowedContent = true;    
	  config.forceSimpleAmpersand = true;

	  //config.disallowedContent = 'img{width,height,float}';
	  //config.extraAllowedContent = 'img[width,height,align],button[onclick]';
	  //config.extraAllowedContent = 'button[onclick]';
	  config.filebrowserUploadUrl = "/file/imageupload?type=image"; //이미지만 업로드
	  config.height = 600;
	  config.contentsCss = ['/static/custom/css/init.css?ver=2','/static/custom/css/layout.css?ver=3','/static/custom/css/common.css?ver=45','/static/ckeditor4.11.4/contents.css?ver=2020122100','/static/ckeditor4.11.4/contents-custom.css?ver=201922'];
	  config.extraPlugins = 'tableresize,imageresizerowandcolumn,uploadimage,tabletools,tableresizerowandcolumn,lineheight,quicktable,specialchar,image2';  
	  config.bodyClass = 'document-editor';
	  config.format_tags = 'p;h1;h2;h3;pre';
	  config.copyFormatting_allowRules ='b s u i em strong; span{text-decoration,font-weight}';
	  config.removeDialogTabs = 'image:advanced;link:advanced';
	  
	  config.pasteFilter = 'semantic-content';
	 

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
