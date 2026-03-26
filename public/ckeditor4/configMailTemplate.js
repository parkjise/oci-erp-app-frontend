/**
 * @license Copyright (c) 2003-2019, CKSource - Frederico Knabben. All rights reserved.
 * For licensing, see https://ckeditor.com/legal/ckeditor-oss-license
 */

CKEDITOR.editorConfig = function(config) {
  config.toolbar = [
    {name  : 'document',
      items: ['Source'],
    },
    {name  : 'clipboard',
      items: ['Undo', 'Redo'],
    },
  ];
  config.height = 400;
  config.defaultLanguage = 'ko';
  config.language = 'ko'; // 언어타입
  //config.customConfig = '';
  config.font_names = '나눔명조/NanumMyeongjo;나눔 고딕/Nanum Gothic;굴림/Gulim;돋움/Dotum;바탕/Batang;궁서/Gungsuh;';
  config.font_defaultLabel = '나눔 고딕'; // 기본 폰트 지정
  config.fontSize_defaultLabel = '12px'; // 기본 폰트 크기 지정
  config.fontSize_sizes = '12px;14px;16px'; // 폰트 크기
  config.line_height = '1em;1.1em;1.2em;1.3em;1.4em;1.5em';

  config.allowedContent = true;
  config.forceSimpleAmpersand = true;

  //config.disallowedContent = 'img{width,height,float}';
  //config.extraAllowedContent = 'img[width,height,align],button[onclick]';
  //config.extraAllowedContent = 'button[onclick]';
  config.filebrowserUploadUrl = '/file/imageupload?type=image'; //이미지만 업로드

  config.format_tags = 'p;h1;h2;h3;pre';
  config.copyFormatting_allowRules = 'b s u i em strong; span{text-decoration,font-weight}';
  config.removeDialogTabs = 'image:advanced;link:advanced';
  config.pasteFilter = 'semantic-content';

};
