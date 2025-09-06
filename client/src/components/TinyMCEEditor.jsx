import PropTypes from 'prop-types';
import { Editor } from '@tinymce/tinymce-react';

export const TinyMCEEditor = ({ content, onChange }) => {
  // Sanitize the content to handle newline characters correctly.
  const sanitizedContent = content.replace(/\\n/g, '\n');

  return (
    <Editor
      apiKey='your-api-key-goes-here' // Replace with your free TinyMCE API key
      value={sanitizedContent} // Use 'value' for a controlled component
      onEditorChange={(newContent, editor) => {
        // The 'markdown' format gets the content as a Markdown string.
        onChange(editor.getContent({ format: 'markdown' }));
      }}
      init={{
        height: 600,
        menubar: false,
        plugins: [
          'markdown', 'advlist', 'autolink', 'lists', 'link', 'image',
          'charmap', 'preview', 'anchor', 'searchreplace', 'visualblocks',
          'code', 'fullscreen', 'insertdatetime', 'media', 'table', 'help', 'wordcount'
        ],
        toolbar: 'undo redo | blocks | ' +
          'bold italic forecolor | alignleft aligncenter ' +
          'alignright alignjustify | bullist numlist outdent indent | ' +
          'removeformat | image link | code | help',
        content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:16px }'
      }}
    />
  );
};

TinyMCEEditor.propTypes = {
  content: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};