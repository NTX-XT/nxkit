# Showcase page layout

Every component page in the showcase app follows one layout, so the docs read the same from page to page. New pages should follow it too.

1. **Docs header** (a text component, made by the docs generator): section name, title, description, the component tag and where it is in the composer, then *Preview* and one line about the sample data. 32px padding on the left and right.
2. **Example groups**, one after another. Each group is:
   - **A label**: a text component with no styles of its own. A bold title and, when it helps, one grey line saying what to notice or try. No numbering.

     ```html
     <div style="margin:24px 32px 8px;font-family:Inter,sans-serif;color:#223046">
       <div style="font:700 15px 'Plus Jakarta Sans',Inter,sans-serif">Title</div>
       <div style="font-size:13px;color:#6F7887;margin-top:2px;max-width:820px">One line on what to notice or try.</div>
     </div>
     ```
   - **A grid** holding the example components, side by side where they fit (set each division's minimum width) and wrapping where they don't. Grid spacing **top 0, right 4, bottom 2, left 4**. Skuid's spacing unit is 8px, so that is 32px on each side, in line with the docs text, and 16px below. Don't use 24: that is 192px a side and squeezes the examples into the middle of the page. A component on its own still goes in a grid.
3. **Add it to a page** and **Properties** (text components made by the docs generator), in the same 32px column.

Home uses the same 32px column, the same heading style as the docs header, and has a card for every component page.

`restyle-pages.js` is the script that brought the 0.8.0 showcase pages into line (run in the browser on the tenant, against the Apps page API). It shows how the rules map to page XML, and can be adapted if pages drift again.
