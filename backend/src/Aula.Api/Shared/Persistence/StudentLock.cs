using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Shared.Persistence;

public static class StudentLock
{
    /// <summary>
    /// Locks the student's row until the current transaction ends, so one student's writes run one at a
    /// time and each sees what the previous one committed. Call it first, before loading anything.
    /// </summary>
    public static Task LockStudentAsync(
        this AppDbContext db,
        int studentId,
        CancellationToken ct
    ) =>
        db.Database.ExecuteSqlInterpolatedAsync(
            $"""SELECT 1 FROM "Students" WHERE "Id" = {studentId} FOR UPDATE""",
            ct
        );
}
