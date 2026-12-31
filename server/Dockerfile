FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node server/harbor.cjs server/continuity.cjs ./server/
COPY --chown=node:node Tide/story.js Tide/fair.js Tide/galley.js Tide/kin.js Tide/orchard.js Tide/estate.js Tide/journey.js Tide/village.js Tide/courier.js Tide/isles.js Tide/happenings.js Tide/wardrobe.js Tide/homestead.js Tide/seafaring.js Tide/people.js Tide/townsfolk.js Tide/satchel.js Tide/hundred.js Tide/saga.js Tide/arcade.js Tide/album.js Tide/shores.js Tide/deep.js Tide/counter.js Tide/calling.js Tide/hearth.js Tide/annals.js Tide/derby.js Tide/manor.js Tide/errand.js Tide/cabin.js Tide/parlor.js Tide/exhibit.js Tide/trail.js Tide/ripple.js Tide/heir.js Tide/diary.js Tide/fields.js Tide/tales.js Tide/reef.js Tide/almanac.js Tide/reserve.js Tide/expedition.js Tide/chronicle.js Tide/sanctuary.js Tide/enterprise.js Tide/harborlife.js Tide/dailylife.js Tide/allotment.js Tide/cove.js Tide/islandlife.js Tide/district.js Tide/arch.js Tide/rules.js Tide/home.js Tide/回聲村_潮燈祭.html ./Tide/
RUN mkdir -p /data && chown node:node /data
USER node
ENV HARBOR_PUBLIC=1 HARBOR_DIR=/data/live HARBOR_BACKUPS=/data/snapshots PORT=8787
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","server/harbor.cjs"]
