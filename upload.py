"""Usage: python upload.py https://your-api ADMIN_TOKEN file.csv
Sends the CSV in small compressed parts. Safe to run again if it stops."""
import csv, gzip, io, os, re, sys, time, urllib.request

csv.field_size_limit(100 * 1024 * 1024)
api, token, path = sys.argv[1].rstrip("/"), sys.argv[2], sys.argv[3]
stem = re.sub(r"[^A-Za-z0-9_-]", "_", os.path.splitext(os.path.basename(path))[0])[:60]

def send(number, header, rows):
    text = io.StringIO()
    writer = csv.writer(text)
    writer.writerow(header)
    writer.writerows(rows)
    body = gzip.compress(text.getvalue().encode("utf-8"))
    for attempt in range(1, 6):
        try:
            request = urllib.request.Request(
                f"{api}/admin/import?name={stem}_{number:03}.csv", data=body, method="POST",
                headers={"Authorization": f"Bearer {token}", "Content-Encoding": "gzip", "User-Agent": "upload/1.0"})
            urllib.request.urlopen(request, timeout=300).read()
            print(f"part {number}: {len(rows)} titles, {len(body) / 1e6:.1f} MB sent")
            return
        except Exception as error:
            print(f"part {number} attempt {attempt} failed: {error}")
            time.sleep(attempt * 5)
    sys.exit("Stopped. Run the same command again.")

with open(path, encoding="utf-8-sig", newline="") as source:
    reader = csv.reader(source)
    header, rows, number = next(reader), [], 1
    for row in reader:
        rows.append(row)
        if len(rows) == 500:
            send(number, header, rows)
            rows, number = [], number + 1
    if rows:
        send(number, header, rows)
