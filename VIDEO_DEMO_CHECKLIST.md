# Video Demo Checklist

Use this guide to record and verify validation videos of the Notification Priority Inbox System.

## Walkthrough Scenarios

### 1. Desktop Walkthrough
- [ ] Launch application on `http://localhost:3000`.
- [ ] Show the header layout, navigation links, and token paste interface.
- [ ] Enter a Bearer token and click Save to retrieve the data.

### 2. Mobile Walkthrough
- [ ] Shrink the window to a mobile aspect ratio (e.g., width under 600px).
- [ ] Open and close the navigation drawer via the hamburger button.
- [ ] Scroll and interact with cards in the mobile viewport.

### 3. Filtering
- [ ] Select "Placement" filter; verify that only Placement cards display.
- [ ] Select "Result" and "Event" filters, then switch back to "All".
- [ ] Verify that filters trigger appropriate network requests and logger records.

### 4. Pagination
- [ ] Click through pagination pages (page 1, page 2).
- [ ] Change the items-per-page limit (5, 10, 20 items per page) and verify the list updates.

### 5. Priority Inbox
- [ ] Click "Priority Inbox" in the menu.
- [ ] Adjust capacity from Top 10 to Top 15 and Top 20.
- [ ] Verify heap items show high-priority formatting (gold highlight borders) and scoring tags.

### 6. Viewed vs New Notifications
- [ ] Identify a notification with the red `NEW` tag.
- [ ] Click on it; verify that the tag vanishes, and the card styles mute immediately.
- [ ] Refresh the page; verify that the viewed status is persistent (stays read).

### 7. Error Handling
- [ ] Enter an invalid Bearer token; verify that the error alert triggers.
- [ ] Break network connection or mock an API fault; verify the error fallback views render.
